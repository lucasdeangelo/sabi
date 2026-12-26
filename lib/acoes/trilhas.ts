"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import type { Resultado } from "@/components/cliente";
import { requireAluno } from "@/lib/auth/session";
import { carregarTrilha, exigirId } from "@/lib/dados/trilha";
import { diasEntre, hoje } from "@/lib/domain/datas";
import { contar, lerTrilha } from "@/lib/domain/importador";
import { IMPORTACOES_DIA, LIMITES_IA, TRILHAS_IA_MES } from "@/lib/domain/limites";
import { trilhasAbertas } from "@/lib/env.server";
import { textoDoArquivo } from "@/lib/server/arquivos";
import { completarImportacao, conferirImportacao, executarCriacao, gravarImportacao, parou, type PedidoIA, type PedidoImportado } from "@/lib/server/geracao";
import { ErroIA, iaLigada, mensagemDoErro } from "@/lib/server/ia";
import { gerarQuestoes } from "@/lib/server/questoes";
import { mudou } from "@/lib/server/mudou";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/types";

const FALHA = { erro: "Não deu para salvar. Confira a conexão e tente de novo." };
const consumir = async (usuario: string, recurso: string, limite: number, mensal = false) => {
  const { data, error } = await createAdminClient().rpc("consumir_ia", { p_usuario: usuario, p_recurso: recurso, p_limite: limite, p_mensal: mensal });
  if (error) throw new Error(error.message);
  return Boolean(data);
};

async function emAndamento(usuario: string) {
  const { data } = await createAdminClient().from("geracao").select("id, status, atualizado_em, tipo").eq("usuario_id", usuario).eq("status", "trabalhando");
  return (data ?? []).find((g) => !parou(g));
}

const pedidoSchema = z.object({
  tipo: z.enum(["vestibular", "concurso", "faculdade", "livre"]),
  descricao: z.string().trim().min(10, "Conte um pouco mais: o que você precisa estudar e para quê.").max(3000, "Resuma o pedido em até 3.000 letras."),
  nivel: z.enum(["iniciante", "intermediario", "avancado"]),
  minutos: z.coerce.number().refine((n) => [30, 60, 120, 180].includes(n)),
  prova: z.union([z.literal(""), z.iso.date()]),
  formatos: z.array(z.enum(["vídeos", "leituras", "questões"])),
});

export async function criarTrilha(_: Resultado, f: FormData): Promise<Resultado> {
  const { aluno } = await requireAluno();
  if (!iaLigada()) return { erro: "A criação com IA está desligada neste servidor." };
  const lido = pedidoSchema.safeParse({ tipo: f.get("tipo"), descricao: f.get("descricao") ?? "", nivel: f.get("nivel"), minutos: f.get("minutos"), prova: f.get("prova") ?? "", formatos: f.getAll("formatos") });
  if (!lido.success) return { erro: lido.error.issues.find((i) => i.path[0] === "descricao")?.message ?? "Confira os campos e tente de novo." };
  const p = lido.data;
  if (p.prova && p.prova <= hoje()) return { erro: "A data da prova precisa ser no futuro." };
  const aberta = await emAndamento(aluno.id);
  if (aberta) return { erro: "O Sabi já está trabalhando em uma trilha sua. Espere ela terminar." };
  let anexo: string | undefined;
  const arquivo = f.get("anexo");
  if (arquivo instanceof File && arquivo.size) {
    if (arquivo.name.toLowerCase().endsWith(".pdf") && !(await consumir(aluno.id, "pdf", LIMITES_IA.pdf))) return { erro: "Você já enviou muitos PDFs hoje. Cole a parte principal no texto." };
    try { anexo = (await textoDoArquivo(arquivo, "ementa")).slice(0, 40_000); } catch (e) { if (!(e instanceof ErroIA)) console.error("anexo", (e as Error).message); return { erro: mensagemDoErro(e) }; }
  }
  if (!(await consumir(aluno.id, "trilha", TRILHAS_IA_MES, true))) return { erro: `Você já criou ${TRILHAS_IA_MES} trilhas com o Sabi neste mês. Dá para importar trilhas ou usar os temas prontos.` };
  const pedido: PedidoIA = { ...p, prova: p.prova || null, semanas: p.prova ? Math.max(1, Math.round(diasEntre(hoje(), p.prova) / 7)) : null, extras: [], anexo, questoes: f.get("questoes") === "on" };
  const { data: g, error } = await createAdminClient().from("geracao").insert({ usuario_id: aluno.id, tipo: "ia", pedido: pedido as unknown as NonNullable<Json> }).select("id").single();
  if (error) return FALHA;
  after(() => executarCriacao(g.id));
  mudou();
  redirect(`/criar/${g.id}`);
}

async function minhaGeracao(id: string) {
  const { aluno, db } = await requireAluno();
  const { data: g } = await db.from("geracao").select("*").eq("id", exigirId(id)).maybeSingle();
  return { aluno, g };
}

/** Marca como trabalhando só se ninguém marcou antes (toque duplo não paga duas vezes). */
async function retomar(id: string, de: { status: string; atualizado_em: string }) {
  const { data } = await createAdminClient().from("geracao").update({ status: "trabalhando", etapa: 0, feito: 0, total: 0, erro: null, atualizado_em: new Date().toISOString() })
    .eq("id", id).eq("status", de.status).eq("atualizado_em", de.atualizado_em).select("id");
  return Boolean(data?.length);
}

export async function tentarDeNovo(id: string): Promise<Resultado> {
  const { aluno, g } = await minhaGeracao(id);
  if (!g || !(g.status === "erro" || parou(g))) return;
  if (g.tipo === "ia" && !(await consumir(aluno.id, "ajuste", LIMITES_IA.ajuste))) return { erro: "Você chegou ao limite de hoje. Tente amanhã." };
  if (await retomar(id, g)) after(() => (g.tipo === "ia" ? executarCriacao(id) : conferirImportacao(id)));
  mudou();
}

export async function pedirAjuste(id: string, _: Resultado, f: FormData): Promise<Resultado> {
  const { aluno, g } = await minhaGeracao(id);
  const pedido = String(f.get("ajuste") ?? "").trim().slice(0, 500);
  if (!g || g.status !== "pronta" || !g.trilha_id) return { erro: "Esta trilha não pode mais ser ajustada aqui." };
  if (pedido.length < 3) return { erro: "Escreva o que você quer mudar." };
  if (!(await consumir(aluno.id, "ajuste", LIMITES_IA.ajuste))) return { erro: "Você chegou ao limite de ajustes de hoje. Tente amanhã." };
  if (await retomar(id, g)) after(() => executarCriacao(id, pedido));
  mudou();
  redirect(`/criar/${id}`);
}

async function matricular(usuario: string, trilha: string, minutos?: number, prova?: string | null) {
  const { error } = await createAdminClient().from("trilha_aluno").upsert({ usuario_id: usuario, trilha_id: trilha, ultimo_acesso: new Date().toISOString(), ...(minutos && { minutos_dia: minutos }), ...(prova && { data_prova: prova }) }, { onConflict: "usuario_id,trilha_id" });
  if (error) throw new Error(error.message);
}

export async function salvarTrilha(id: string): Promise<Resultado> {
  const { aluno, g } = await minhaGeracao(id);
  if (!g || !g.trilha_id || !["pronta", "salva"].includes(g.status)) return { erro: "A trilha ainda não está pronta." };
  const p = g.pedido as unknown as PedidoIA;
  const admin = createAdminClient();
  const { error } = await admin.from("trilha").update({ situacao: "pronta", publica: trilhasAbertas() }).eq("id", g.trilha_id).eq("criada_por", aluno.id);
  if (error) return FALHA;
  await matricular(aluno.id, g.trilha_id, p.minutos, p.prova);
  await admin.from("geracao").update({ status: "salva" }).eq("id", id);
  mudou();
  redirect(`/criar/${id}/pronta`);
}

export async function descartarGeracao(id: string): Promise<Resultado> {
  const { aluno, g } = await minhaGeracao(id);
  if (!g || g.status === "salva" || (g.status === "trabalhando" && !parou(g))) return { erro: "Espere terminar para descartar." };
  const admin = createAdminClient();
  if (g.trilha_id) await admin.from("trilha").delete().eq("id", g.trilha_id).eq("criada_por", aluno.id).eq("situacao", "rascunho");
  const { error } = await admin.from("geracao").delete().eq("id", id).eq("usuario_id", aluno.id);
  if (error) return FALHA;
  mudou();
}

// ---- Edição de trilha própria (na prévia ou depois) ----

async function minhaTrilhaDoTopico(topicoId: string) {
  const { aluno, db } = await requireAluno();
  const { data } = await db.from("topico").select("id, modulo!inner(id, trilha!inner(id, criada_por, publico))").eq("id", exigirId(topicoId)).maybeSingle();
  return data && data.modulo.trilha.criada_por === aluno.id ? { aluno, topico: data.id, trilha: data.modulo.trilha } : null;
}
export async function moverTopico(topicoId: string, passo: 1 | -1): Promise<Resultado> {
  const m = await minhaTrilhaDoTopico(topicoId);
  if (!m) return FALHA;
  const { error } = await createAdminClient().rpc("mover_topico", { p_usuario: m.aluno.id, p_topico: m.topico, p_passo: passo === 1 ? 1 : -1 });
  if (error) return FALHA;
  mudou();
}
export async function apagarTopico(topicoId: string): Promise<Resultado> {
  const m = await minhaTrilhaDoTopico(topicoId);
  if (!m) return FALHA;
  const { error } = await createAdminClient().from("topico").delete().eq("id", m.topico);
  if (error) return FALHA;
  mudou();
}
export async function tirarConteudo(topicoId: string, conteudoId: string): Promise<Resultado> {
  const m = await minhaTrilhaDoTopico(topicoId);
  if (!m) return FALHA;
  const { error } = await createAdminClient().from("conteudo_topico").delete().eq("topico_id", m.topico).eq("conteudo_id", exigirId(conteudoId));
  if (error) return FALHA;
  mudou();
}
export async function maisQuestoes(topicoId: string): Promise<Resultado> {
  const m = await minhaTrilhaDoTopico(topicoId);
  if (!m) return FALHA;
  if (!iaLigada()) return { erro: "A criação com IA está desligada neste servidor." };
  if (!(await consumir(m.aluno.id, "questoes", LIMITES_IA.questoes))) return { erro: "Você chegou ao limite de questões novas de hoje." };
  try { await gerarQuestoes(m.topico, 5); mudou(); } catch (e) { console.error("questoes", (e as Error).message); return { erro: mensagemDoErro(e) }; }
}
export async function renomearTrilha(id: string, _: Resultado, f: FormData): Promise<Resultado> {
  const { db } = await requireAluno();
  const titulo = String(f.get("titulo") ?? "").trim();
  if (!titulo || titulo.length > 120) return { erro: "Use um nome com até 120 letras." };
  const { data, error } = await db.from("trilha").update({ titulo }).eq("id", exigirId(id)).select("id");
  if (error || !data.length) return FALHA;
  mudou();
  return { ok: "Nome salvo" };
}
export async function apagarTrilha(id: string): Promise<Resultado> {
  const { minha, trilha } = await carregarTrilha(id);
  if (!minha) return FALHA;
  const { db } = await requireAluno();
  const { error } = await db.from("trilha").delete().eq("id", trilha.id);
  if (error) return FALHA;
  mudou();
  redirect("/inicio");
}

// ---- Convite ----

export async function entrarPorConvite(codigo: string): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const { data: t } = await createAdminClient().from("trilha").select("id").eq("codigo_convite", z.string().max(40).parse(codigo)).eq("situacao", "pronta").maybeSingle();
  if (!t) return { erro: "Este convite não vale mais." };
  await matricular(aluno.id, t.id);
  mudou();
  redirect(`/trilhas/${t.id}`);
}

// ---- Importação ----

export async function importarTrilha(_: Resultado, f: FormData): Promise<Resultado> {
  const { aluno } = await requireAluno();
  const arquivo = f.get("arquivo");
  const deArquivo = arquivo instanceof File && arquivo.size > 0;
  let texto = String(f.get("texto") ?? "");
  if (deArquivo) {
    if (arquivo.name.toLowerCase().endsWith(".pdf") && iaLigada() && !(await consumir(aluno.id, "pdf", LIMITES_IA.pdf))) return { erro: "Você já enviou muitos PDFs hoje. Cole o texto da trilha." };
    try { texto = await textoDoArquivo(arquivo, "trilha"); } catch (e) { if (!(e instanceof ErroIA)) console.error("arquivo", (e as Error).message); return { erro: mensagemDoErro(e) }; }
  }
  if (!texto.trim()) return { erro: "Cole o texto da trilha ou escolha um arquivo." };
  const trilha = lerTrilha(texto);
  if (!contar(trilha).topicos) return { erro: "Não achamos módulos e tópicos nesse texto. Use títulos com # para os módulos, ou peça a trilha com o nosso prompt modelo." };
  if (!(await consumir(aluno.id, "importacao", IMPORTACOES_DIA))) return { erro: "Você chegou ao limite de importações de hoje. Tente amanhã." };
  const nome = (String(f.get("nome") ?? "").trim() || trilha.titulo || "Minha trilha").slice(0, 120);
  const pedido: PedidoImportado = { origem: deArquivo ? "arquivo" : "texto", nome, trilha, links: {} };
  const { data: g, error } = await createAdminClient().from("geracao").insert({ usuario_id: aluno.id, tipo: "importada", pedido: pedido as unknown as NonNullable<Json> }).select("id").single();
  if (error) return FALHA;
  after(() => conferirImportacao(g.id));
  mudou();
  redirect(`/importar/${g.id}`);
}

export async function concluirImportacao(id: string, _: Resultado, f: FormData): Promise<Resultado> {
  const { aluno, g } = await minhaGeracao(id);
  if (!g || g.tipo !== "importada") return FALHA;
  if (g.status === "salva") redirect(`/importar/${id}/pronta`);
  if (g.status !== "pronta") return { erro: "Ainda estamos conferindo os links." };
  const publico = z.enum(["vestibular", "concurso", "faculdade", "livre"]).catch("livre").parse(f.get("publico"));
  const admin = createAdminClient();
  // Reserva a importação: um segundo toque não grava a trilha duas vezes.
  const { data: reservada } = await admin.from("geracao").update({ status: "salva", atualizado_em: new Date().toISOString() }).eq("id", id).eq("status", "pronta").select("id");
  if (!reservada?.length) redirect(`/importar/${id}/pronta`);
  try {
    const r = await gravarImportacao(aluno.id, g.pedido as unknown as PedidoImportado, { publico, trocarQuebrados: f.get("trocar") === "on", completar: f.get("completar") === "on", buscar: f.get("buscar") === "on" });
    await admin.from("trilha").update({ situacao: "pronta", publica: trilhasAbertas() }).eq("id", r.trilha);
    await matricular(aluno.id, r.trilha);
    await admin.from("geracao").update({ trilha_id: r.trilha }).eq("id", id);
    after(() => completarImportacao(aluno.id, r, publico).catch((e) => console.error("completar importação", (e as Error).message)));
  } catch (e) {
    console.error("importar", (e as Error).message);
    await admin.from("geracao").update({ status: "pronta" }).eq("id", id);
    return { erro: "Não deu para importar agora. Tente de novo." };
  }
  mudou();
  redirect(`/importar/${id}/pronta`);
}
