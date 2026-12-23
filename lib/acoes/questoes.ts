"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { Resultado } from "@/components/cliente";
import { requireAluno } from "@/lib/auth/session";
import { carregarTopico, exigirId } from "@/lib/dados/trilha";
import { LIMITES_IA } from "@/lib/domain/limites";
import { iaLigada, mensagemDoErro } from "@/lib/server/ia";
import { gerarQuestoes } from "@/lib/server/questoes";
import { mudou } from "@/lib/server/mudou";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";

const FALHA = { erro: "Não deu para montar as questões agora. Tente de novo." };
type Novo = Omit<Database["public"]["Tables"]["simulado"]["Insert"], "usuario_id">;

async function abrir(usuario: string, novo: Novo): Promise<string | null> {
  const { data, error } = await createAdminClient().from("simulado").insert({ ...novo, usuario_id: usuario }).select("id").single();
  if (error) console.error("simulado", error.message);
  return data?.id ?? null;
}

/** Questões de campeonato aberto não entram na prática, que mostra o gabarito. */
async function foraDeCampeonato(ids: string[]): Promise<string[]> {
  const { data, error } = await createAdminClient().from("campeonato").select("questoes").eq("encerrado", false).gt("fim", new Date().toISOString());
  if (error) throw new Error(error.message);
  const reservadas = new Set(data.flatMap((c) => c.questoes));
  return ids.filter((id) => !reservadas.has(id));
}

export async function montarSimulado(_: Resultado, f: FormData): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const areas = f.getAll("areas").map(String).filter(Boolean).slice(0, 20);
  const qtd = z.coerce.number().int().min(5).max(45).catch(10).parse(f.get("qtd"));
  if (!areas.length) return { erro: "Escolha pelo menos uma área." };
  const { data, error } = await createAdminClient().rpc("sortear_questoes", { p_usuario: aluno.id, p_areas: areas, p_qtd: qtd });
  if (error) return FALHA;
  if (!data?.length) return { erro: "Ainda não há questões nessas áreas." };
  const id = await abrir(aluno.id, {
    tipo: "simulado", titulo: `Simulado de ${areas.length > 2 ? `${areas.length} áreas` : areas.join(" e ")}`.slice(0, 120), questoes: data, gabarito_no_fim: f.get("noFim") === "on",
    prazo_em: f.get("cronometro") === "on" ? new Date(Date.now() + data.length * 3 * 60_000).toISOString() : null,
  });
  if (!id) return FALHA;
  mudou();
  redirect(`/simulado/${id}`);
}

export async function praticarTopico(topicoId: string): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  const t = await carregarTopico(topicoId);
  const ler = async () => (await db.from("questao").select("id").eq("topico_id", t.topico.id).limit(200)).data ?? [];
  let ids = (await ler()).map((q) => q.id);
  if (!ids.length) {
    if (!iaLigada()) return { erro: "Este tópico ainda não tem questões." };
    const { data: pode } = await createAdminClient().rpc("consumir_ia", { p_usuario: aluno.id, p_recurso: "questoes", p_limite: LIMITES_IA.questoes });
    if (!pode) return { erro: "Você chegou ao limite de questões novas de hoje. Amanhã tem mais." };
    try { await gerarQuestoes(t.topico.id, 5); } catch (e) { console.error("questoes", (e as Error).message); return { erro: mensagemDoErro(e) }; }
    ids = (await ler()).map((q) => q.id);
    if (!ids.length) return FALHA;
  }
  ids = await foraDeCampeonato(ids);
  if (!ids.length) return { erro: "As questões deste tópico estão em um campeonato aberto. Elas voltam quando ele terminar." };
  // Primeiro as que o aluno ainda não respondeu.
  const { data: feitas } = await db.from("resposta").select("questao_id").in("questao_id", ids);
  const vistas = new Set((feitas ?? []).map((r) => r.questao_id));
  ids.sort((a, b) => Number(vistas.has(a)) - Number(vistas.has(b)));
  const id = await abrir(aluno.id, { tipo: "licao", titulo: t.topico.titulo.slice(0, 120), topico_id: t.topico.id, questoes: ids.slice(0, 10), gabarito_no_fim: false });
  if (!id) return FALHA;
  mudou();
  redirect(`/simulado/${id}`);
}

export async function revisarErros(): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const erros = await foraDeCampeonato(await questoesErradas(aluno.id));
  if (!erros.length) return { erro: "Nenhum erro para revisar. Muito bem!" };
  const id = await abrir(aluno.id, { tipo: "erros", titulo: "Revisão dos erros", questoes: erros.slice(0, 20), gabarito_no_fim: false });
  if (!id) return FALHA;
  mudou();
  redirect(`/simulado/${id}`);
}

/** Questões cuja última resposta, em prova terminada, foi errada. */
async function questoesErradas(usuario: string): Promise<string[]> {
  const { data } = await createAdminClient().from("resposta").select("questao_id, correta, simulado!inner(finalizado_em)").eq("usuario_id", usuario)
    .not("simulado.finalizado_em", "is", null).order("criado_em", { ascending: false }).limit(1000);
  const ultima = new Map<string, boolean>();
  for (const r of data ?? []) if (!ultima.has(r.questao_id)) ultima.set(r.questao_id, r.correta);
  return [...ultima].filter(([, certa]) => !certa).map(([id]) => id);
}

export async function comecarCampeonato(campeonatoId: string): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  exigirId(campeonatoId);
  const admin = createAdminClient();
  const [{ data: c }, { data: inscrito }, { data: feito }] = await Promise.all([
    admin.from("campeonato").select("*").eq("id", campeonatoId).maybeSingle(),
    db.from("campeonato_inscricao").select("campeonato_id").eq("campeonato_id", campeonatoId).eq("usuario_id", aluno.id).maybeSingle(),
    db.from("simulado").select("id").eq("campeonato_id", campeonatoId).maybeSingle(),
  ]);
  if (feito) redirect(`/simulado/${feito.id}`);
  if (!c || !inscrito) return { erro: "Entre no campeonato antes de começar." };
  const agora = Date.now();
  if (c.encerrado || Date.parse(c.fim) < agora) return { erro: "Este campeonato já terminou." };
  const id = await abrir(aluno.id, {
    tipo: "campeonato", titulo: c.titulo.slice(0, 120), campeonato_id: c.id, questoes: c.questoes, gabarito_no_fim: true,
    prazo_em: new Date(Math.min(agora + c.minutos * 60_000, Date.parse(c.fim))).toISOString(),
  });
  if (!id) return FALHA;
  mudou();
  redirect(`/simulado/${id}`);
}

export type Retorno = { erro: string } | { esgotado: true } | { gravada: true } | { correta: boolean; letra: string; gabarito: string; explicacao: string | null; passos: string[]; xp: number };

/**
 * Não chama mudou(): a prova segue na tela enquanto as respostas são gravadas por trás (components/envios.tsx).
 * Prova já fechada volta como "esgotado", e não como erro, para a fila não insistir no que nunca vai entrar.
 */
export async function responder(simuladoId: string, questaoId: string, letra: string): Promise<Retorno> {
  const { aluno } = await requireAluno();
  if (!/^[A-E]$/.test(letra)) return { erro: "Escolha uma alternativa." };
  const { data, error } = await createAdminClient().rpc("responder_questao", { p_usuario: aluno.id, p_simulado: exigirId(simuladoId), p_questao: exigirId(questaoId), p_letra: letra });
  if (error?.message.includes("fora do simulado") || error?.message.includes("simulado inexistente")) return { esgotado: true };
  return error ? { erro: "Não deu para salvar a resposta. Tente de novo." } : (data as Retorno);
}

export async function finalizar(simuladoId: string): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const { error } = await createAdminClient().rpc("finalizar_simulado", { p_usuario: aluno.id, p_simulado: exigirId(simuladoId) });
  if (error) return { erro: "Não deu para terminar agora. Suas respostas estão salvas: tente de novo." };
  mudou();
  redirect(`/simulado/${simuladoId}/resultado`);
}
