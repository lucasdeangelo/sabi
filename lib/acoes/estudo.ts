"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import type { Resultado } from "@/components/cliente";
import { requireAluno } from "@/lib/auth/session";
import { hoje, somarDias } from "@/lib/domain/datas";
import { BAU, XP } from "@/lib/domain/progresso";
import { carregarTopico, carregarTrilha } from "@/lib/dados/trilha";
import { LIMITES_IA } from "@/lib/domain/limites";
import { buscarSeFaltar, processarFila } from "@/lib/server/fila";
import { iaLigada, mensagemDoErro, MODELO_VOLUME, resumirTopico } from "@/lib/server/ia";
import { mudou } from "@/lib/server/mudou";
import { createAdminClient } from "@/lib/supabase/admin";

const FALHA = { erro: "Não deu para salvar. Confira a conexão e tente de novo." };

async function garantirInscricao(usuario: string, trilha: string) {
  const { error } = await createAdminClient().from("trilha_aluno")
    .upsert({ usuario_id: usuario, trilha_id: trilha, ultimo_acesso: new Date().toISOString() }, { onConflict: "usuario_id,trilha_id" });
  if (error) throw new Error(error.message);
}

/** Minutos desde o começo da etapa, com teto: aba esquecida aberta não conta como estudo. */
const minutosDesde = (inicio: string | undefined, teto: number) =>
  inicio ? Math.min(teto, Math.max(0, Math.round((Date.now() - Date.parse(inicio)) / 60_000))) : 0;

export async function comecarTrilha(trilhaId: string): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const { trilha } = await carregarTrilha(trilhaId);
  await garantirInscricao(aluno.id, trilha.id);
  mudou();
  redirect(`/trilhas/${trilha.id}`);
}

export async function sairDaTrilha(trilhaId: string): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const { error } = await createAdminClient().from("trilha_aluno").delete().eq("usuario_id", aluno.id).eq("trilha_id", z.uuid().parse(trilhaId));
  if (error) return FALHA;
  mudou();
  redirect("/inicio");
}

export async function salvarJaSei(topicoId: string, _: Resultado, f: FormData): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const t = await carregarTopico(topicoId);
  await garantirInscricao(aluno.id, t.trilha.id);
  const pulou = f.get("pular") === "1";
  const { error } = await createAdminClient().from("ciclo").upsert({
    usuario_id: aluno.id, topico_id: t.topico.id, etapa: Math.max(2, t.ciclo?.etapa ?? 0), etapa_em: new Date().toISOString(),
    ja_sei: pulou ? null : String(f.get("jaSei") ?? "").trim().slice(0, 8000) || null,
  }, { onConflict: "usuario_id,topico_id" });
  if (error) return FALHA;
  // Tópico sem material: o pedido entra na fila antes de abrir a tela (ela mostra "procurando") e a busca roda depois.
  try { await buscarSeFaltar(t.topico.id, t.trilha.publico); } catch (e) { console.error("pedir busca", (e as Error).message); }
  after(async () => { try { await processarFila(4); } catch (e) { console.error("busca", (e as Error).message); } });
  mudou();
  redirect(`/topicos/${t.topico.id}/estudar`);
}

export async function marcarConteudo(topicoId: string, conteudoId: string): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  const t = await carregarTopico(topicoId);
  const c = t.conteudos.find((x) => x.id === conteudoId);
  if (!c) return { erro: "Conteúdo não encontrado." };
  if (!c.feito) {
    const { error } = await db.from("interacao").insert({ conteudo_id: c.id, topico_id: t.topico.id, tipo: "concluido" });
    if (error) return FALHA;
    const r = await createAdminClient().rpc("recompensar", {
      p_usuario: aluno.id, p_chave: `conteudo:${c.id}`, p_xp: c.tipo === "video" ? XP.video : XP.leitura, p_topico: t.topico.id,
    });
    if (r.error) return FALHA;
  }
  mudou();
}

export async function avisarConteudo(topicoId: string, conteudoId: string, tipo: "nao_ajudou" | "link_quebrado"): Promise<Resultado> {
  const { db } = await requireAluno();
  const t = await carregarTopico(topicoId);
  if (!t.conteudos.some((x) => x.id === conteudoId) || !["nao_ajudou", "link_quebrado"].includes(tipo)) return { erro: "Conteúdo não encontrado." };
  const { error } = await db.from("interacao").insert({ conteudo_id: conteudoId, topico_id: t.topico.id, tipo });
  return error ? FALHA : { ok: "Obrigado! Isso melhora a ordem dos conteúdos." };
}

export async function terminarEstudo(topicoId: string): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const t = await carregarTopico(topicoId);
  if (!t.ciclo) redirect(`/topicos/${topicoId}/ativar`);
  if (t.ciclo.etapa < 3) {
    const admin = createAdminClient();
    const { data, error } = await admin.from("ciclo").update({ etapa: 3, etapa_em: new Date().toISOString() })
      .eq("usuario_id", aluno.id).eq("topico_id", t.topico.id).eq("etapa", 2).select("topico_id");
    if (error) return FALHA;
    if (data.length) await admin.rpc("registrar_estudo", { p_usuario: aluno.id, p_minutos: minutosDesde(t.ciclo.etapa_em, 120) });
  }
  mudou();
  redirect(`/topicos/${topicoId}/lembrar`);
}

export async function salvarResumo(topicoId: string, _: Resultado, f: FormData): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const t = await carregarTopico(topicoId);
  if (!t.ciclo || t.ciclo.etapa < 3) redirect(`/topicos/${topicoId}/ativar`);
  const resumo = String(f.get("resumo") ?? "").trim().slice(0, 20000);
  if (resumo.length < 20) return { erro: "Escreva pelo menos uma ou duas frases. Vale escrever o que ficou confuso." };
  const admin = createAdminClient();
  const { error } = await admin.from("ciclo").update({ resumo, etapa: Math.max(4, t.ciclo.etapa), etapa_em: new Date().toISOString() })
    .eq("usuario_id", aluno.id).eq("topico_id", t.topico.id);
  if (error) return FALHA;
  if (t.ciclo.etapa === 3) await admin.rpc("registrar_estudo", { p_usuario: aluno.id, p_minutos: minutosDesde(t.ciclo.etapa_em, 60) });
  mudou();
  redirect(`/topicos/${topicoId}/conferir`);
}

const conferirSchema = z.object({
  respostas: z.array(z.object({ texto: z.string().trim().min(1).max(300), nota: z.enum(["lembrei", "parcial", "esqueci"]) })).max(30),
  cartoes: z.array(z.object({ frente: z.string().trim().min(1).max(500), verso: z.string().trim().min(1).max(1000) })).max(20),
  confianca: z.number().int().min(1).max(4),
});

export async function concluirTopico(topicoId: string, dados: z.infer<typeof conferirSchema>): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const t = await carregarTopico(topicoId);
  if (!t.ciclo || t.ciclo.etapa < 4) redirect(`/topicos/${topicoId}/ativar`);
  const lido = conferirSchema.safeParse(dados);
  if (!lido.success) return { erro: "Marque como você se saiu e quão seguro está." };
  if (lido.data.respostas.length < t.perguntas.length) return { erro: "Marque como você se saiu em cada pergunta." };
  const admin = createAdminClient();
  // A condição em concluido_em evita gravar duas vezes em toque duplo.
  const { data, error } = await admin.from("ciclo").update({
    etapa: 5, conferencia: lido.data.respostas, confianca: lido.data.confianca, concluido_em: new Date().toISOString(), etapa_em: new Date().toISOString(),
  }).eq("usuario_id", aluno.id).eq("topico_id", t.topico.id).is("concluido_em", null).select("topico_id");
  if (error) return FALHA;
  if (data.length) {
    const passos = await Promise.all([
      admin.from("revisao_topico").upsert({ usuario_id: aluno.id, topico_id: t.topico.id, proxima: somarDias(hoje(), 1) }, { onConflict: "usuario_id,topico_id", ignoreDuplicates: true }),
      admin.from("progresso_topico").upsert({ usuario_id: aluno.id, topico_id: t.topico.id, status: "concluido", atualizado_em: new Date().toISOString() }, { onConflict: "usuario_id,topico_id" }),
      admin.rpc("registrar_estudo", { p_usuario: aluno.id, p_minutos: minutosDesde(t.ciclo.etapa_em, 30) }),
      admin.rpc("recompensar", { p_usuario: aluno.id, p_chave: `topico:${t.topico.id}`, p_xp: XP.topico, p_topico: t.topico.id }),
    ]);
    // Os cartões vão por último: se algo antes falhar, a nova tentativa não os cria em dobro.
    const falhou = passos.some((p) => p.error) || (lido.data.cartoes.length > 0
      && Boolean((await admin.from("cartao").insert(lido.data.cartoes.map((c) => ({ ...c, usuario_id: aluno.id, topico_id: t.topico.id })))).error));
    if (falhou) {
      // Reabre a etapa para o aluno poder concluir de novo; as recompensas não se repetem.
      await admin.from("ciclo").update({ etapa: 4, concluido_em: null }).eq("usuario_id", aluno.id).eq("topico_id", t.topico.id);
      return FALHA;
    }
  }
  mudou();
  redirect(`/topicos/${topicoId}/concluida`);
}

export async function abrirBau(trilhaId: string, moduloId: string): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const t = await carregarTrilha(trilhaId);
  const m = t.modulos.find((x) => x.id === moduloId);
  if (!m?.completo) return { erro: "Conclua todos os tópicos do módulo para abrir." };
  // Trilha própria não paga moedas: daria para criar módulos vazios só para ganhar.
  const moedas = t.trilha.publica ? BAU.moedas : 0;
  const { error } = await createAdminClient().rpc("recompensar", { p_usuario: aluno.id, p_chave: `modulo:${m.id}`, p_xp: 0, p_moedas: moedas });
  if (error) return FALHA;
  mudou();
  return { ok: "Baú aberto" };
}

export async function criarCartao(topicoId: string | null, frente: string, verso: string): Promise<Resultado> {
  const { db } = await requireAluno();
  const c = z.object({ frente: z.string().trim().min(1).max(500), verso: z.string().trim().min(1).max(1000) }).safeParse({ frente, verso });
  if (!c.success) return { erro: "Preencha a frente e o verso do cartão." };
  const { error } = await db.from("cartao").insert({ ...c.data, topico_id: topicoId });
  if (error) return FALHA;
  mudou();
  return { ok: "Cartão criado" };
}

/** Resumo do Sabi, um por tópico, compartilhado por quem estuda o tópico. */
export async function gerarResumo(topicoId: string): Promise<Resultado> {
  const { aluno, db } = await requireAluno();
  const t = await carregarTopico(topicoId);
  const { data: ja } = await db.from("resumo_topico").select("topico_id").eq("topico_id", t.topico.id).maybeSingle();
  if (ja) return mudou();
  if (!iaLigada()) return { erro: "A criação com IA está desligada neste servidor." };
  const admin = createAdminClient();
  const { data: pode } = await admin.rpc("consumir_ia", { p_usuario: aluno.id, p_recurso: "resumo", p_limite: LIMITES_IA.resumo });
  if (!pode) return { erro: "Você chegou ao limite de resumos de hoje. Amanhã tem mais." };
  try {
    const texto = await resumirTopico({ topico: t.topico.titulo, trilha: t.trilha.titulo, perguntas: t.perguntas });
    const { error } = await admin.from("resumo_topico").upsert({ topico_id: t.topico.id, texto, modelo: MODELO_VOLUME }, { onConflict: "topico_id" });
    if (error) return FALHA;
    mudou();
  } catch (e) { console.error("resumo", (e as Error).message); return { erro: mensagemDoErro(e) }; }
}

export async function concluirLeitura(topicoId: string): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const t = await carregarTopico(topicoId);
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("recompensar", { p_usuario: aluno.id, p_chave: `resumo:${t.topico.id}`, p_xp: XP.leitura, p_topico: t.topico.id });
  if (error) return FALHA;
  if ((data as { novo?: boolean }).novo) await admin.rpc("registrar_estudo", { p_usuario: aluno.id, p_minutos: 3 });
  mudou();
  redirect(`/topicos/${t.topico.id}`);
}
