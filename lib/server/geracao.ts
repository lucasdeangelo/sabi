import "server-only";

import { contar, type TrilhaImportada } from "@/lib/domain/importador";
import { LIMITES_IA } from "@/lib/domain/limites";
import { dominioDe, normalizarUrl } from "@/lib/domain/urls";
import { emLotes, testarLink, type EstadoLink } from "@/lib/server/baixar";
import { gravarConteudos, processarFila, recalcularRanking, solicitarBusca } from "@/lib/server/fila";
import { iaLigada, mensagemDoErro, planejarTrilha, type Pedido, type Plano } from "@/lib/server/ia";
import { gerarQuestoes } from "@/lib/server/questoes";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database, Json } from "@/lib/supabase/types";

type Mudanca = Database["public"]["Tables"]["geracao"]["Update"];
export type PedidoIA = Pedido & { questoes: boolean; resumo?: string };
export type PedidoImportado = { origem: "texto" | "arquivo"; nome: string; trilha: TrilhaImportada; links: Record<string, EstadoLink> };

/** Sem notícia por este tempo, a geração parou (servidor reiniciado, por exemplo). */
export const PARADA_MS = 12 * 60_000;
export const parou = (g: { status: string; atualizado_em: string }) => g.status === "trabalhando" && Date.now() - Date.parse(g.atualizado_em) > PARADA_MS;

const anotar = async (id: string, m: Mudanca) => {
  const { error } = await createAdminClient().from("geracao").update({ ...m, atualizado_em: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(`geracao: ${error.message}`);
};
const avisar = (usuario: string, titulo: string, href: string) => createAdminClient().from("aviso").insert({ usuario_id: usuario, titulo: titulo.slice(0, 160), href });

type ParaSalvar = { titulo: string; objetivo: string; nivel: string; publico: string; area: string; raciocinio: string; semanas: number | null; horas: number; modulos: { titulo: string; area: string; porque: string; topicos: { titulo: string; descricao: string; minutos: number; perguntas: string[]; dicas: string[]; termos: string[]; excluir: string[] }[] }[] };
async function salvarPlano(usuario: string, trilha: string | null, plano: ParaSalvar, origem: "ia" | "importada" | "manual") {
  // p_trilha nulo cria uma trilha nova; o tipo gerado não mostra que o parâmetro aceita nulo.
  const { data, error } = await createAdminClient().rpc("salvar_plano", { p_usuario: usuario, p_trilha: trilha as string, p_plano: plano as unknown as Json, p_origem: origem });
  if (error) throw new Error(`salvar_plano: ${error.message}`);
  return data as { trilha: string; topicos: string[] };
}

/** Busca material para os tópicos até acabar ou estourar o tempo. O que sobrar fica para a rotina da fila. */
async function buscarConteudos(topicos: string[], publico: string, id: string) {
  const db = createAdminClient();
  await solicitarBusca(topicos, publico, 5);
  const total = topicos.length;
  const limite = Date.now() + 110_000;
  await anotar(id, { feito: 0, total });
  while (Date.now() < limite) {
    const feitos = await processarFila(8);
    const { data } = await db.from("fila_busca").select("topico_id").in("topico_id", topicos).eq("status", "pendente").lte("agendado_para", new Date().toISOString());
    const faltam = new Set((data ?? []).map((f) => f.topico_id)).size;
    await anotar(id, { feito: total - faltam });
    if (!faltam || !feitos.length) break;
  }
}

/** Resumo do plano gravado, para o modelo ajustar em vez de recomeçar. */
async function planoAtual(trilha: string): Promise<string> {
  const { data } = await createAdminClient().from("modulo").select("titulo, ordem, topico(titulo, ordem, minutos_estimados)").eq("trilha_id", trilha).order("ordem");
  return (data ?? []).map((m) => `## ${m.titulo}\n${m.topico.sort((a, b) => a.ordem - b.ordem).map((t) => `- ${t.titulo} (${t.minutos_estimados ?? 60} min)`).join("\n")}`).join("\n");
}

/** Roda depois da resposta: planeja, busca conteúdo e cria as primeiras questões. */
export async function executarCriacao(id: string, ajuste?: string): Promise<void> {
  const db = createAdminClient();
  const { data: g } = await db.from("geracao").select("*").eq("id", id).single();
  if (!g) return;
  const p = g.pedido as unknown as PedidoIA;
  try {
    const plano: Plano = await planejarTrilha(p, ajuste && g.trilha_id ? { plano: await planoAtual(g.trilha_id), pedido: ajuste } : undefined);
    await anotar(id, { etapa: 1, pedido: { ...p, resumo: plano.resumo_pedido } as unknown as NonNullable<Json> });
    const horas = Math.max(1, Math.round(plano.modulos.flatMap((m) => m.topicos).reduce((n, t) => n + t.minutos, 0) / 60));
    const { trilha, topicos } = await salvarPlano(g.usuario_id, g.trilha_id, { ...plano, nivel: p.nivel, publico: p.tipo, semanas: p.semanas ?? null, horas }, "ia");
    await anotar(id, { etapa: 2, trilha_id: trilha });
    await buscarConteudos(topicos, p.tipo, id);
    await anotar(id, { etapa: 3 });
    if (p.questoes) {
      // Só o primeiro módulo agora; os outros ganham questões quando o aluno chega neles.
      const { data: m } = await db.from("modulo").select("topico(id)").eq("trilha_id", trilha).eq("ordem", 1).single();
      await emLotes((m?.topico ?? []).slice(0, 4), 2, async (t) => { try { await gerarQuestoes(t.id, 5); } catch (e) { console.error("questoes da trilha", (e as Error).message); } });
    }
    await anotar(id, { status: "pronta", etapa: 4, erro: null });
    await avisar(g.usuario_id, `Sua trilha está pronta para conferir: ${plano.titulo}`, `/criar/${id}/previa`);
  } catch (e) {
    console.error("criar trilha", (e as Error).message);
    await anotar(id, { status: "erro", erro: mensagemDoErro(e) }).catch(() => undefined);
  }
}

/** Testa os links da trilha importada, poucos por vez para não pesar nos sites. */
export async function conferirImportacao(id: string): Promise<void> {
  const db = createAdminClient();
  const { data: g } = await db.from("geracao").select("*").eq("id", id).single();
  if (!g) return;
  const p = g.pedido as unknown as PedidoImportado;
  try {
    const urls = [...new Set(p.trilha.modulos.flatMap((m) => m.topicos.flatMap((t) => t.links.map((l) => l.url))))];
    await anotar(id, { etapa: 1, total: urls.length, feito: 0 });
    const links: Record<string, EstadoLink> = {};
    let feito = 0, gravado = 0;
    await emLotes(urls, 6, async (u) => {
      links[u] = await testarLink(u);
      feito++;
      if (feito - gravado >= 5) { gravado = feito; await anotar(id, { feito, pedido: { ...p, links } as unknown as NonNullable<Json> }); }
    });
    await anotar(id, { status: "pronta", etapa: 4, feito, pedido: { ...p, links } as unknown as NonNullable<Json> });
  } catch (e) {
    console.error("importar trilha", (e as Error).message);
    await anotar(id, { status: "erro", erro: "Não deu para conferir os links. Tente de novo." }).catch(() => undefined);
  }
}

export const LIVRES = /(^|\.)(wikipedia\.org|wikibooks\.org|wikiversity\.org|wikimedia\.org|gov\.br)$/;
export const ehLivre = (url: string) => LIVRES.test(dominioDe(url));

/** Grava a trilha conferida. Devolve o id e o que completar depois da resposta. */
export async function gravarImportacao(usuario: string, p: PedidoImportado, escolhas: { publico: string; trocarQuebrados: boolean; completar: boolean; buscar: boolean }) {
  const db = createAdminClient();
  const c = contar(p.trilha);
  const plano: ParaSalvar = {
    titulo: p.nome, objetivo: "", nivel: "", publico: escolhas.publico, area: "", raciocinio: "", semanas: null, horas: c.topicos,
    modulos: p.trilha.modulos.map((m) => ({ titulo: m.titulo, area: "", porque: "", topicos: m.topicos.map((t) => ({ titulo: t.titulo, descricao: t.semLink.length ? `Também estava na trilha original, sem link: ${t.semLink.join("; ")}`.slice(0, 1000) : "", minutos: 60, perguntas: t.perguntas, dicas: [], termos: [t.titulo], excluir: [] })) })),
  };
  const { trilha, topicos } = await salvarPlano(usuario, null, plano, "importada");
  try {
    const originais = p.trilha.modulos.flatMap((m) => m.topicos);
    const { data: fonte } = await db.from("fonte").select("id").eq("slug", "manual").single();
    const semMaterial: string[] = [], questoes: { topico: string; textos: string[] }[] = [];
    const ligar: Database["public"]["Tables"]["conteudo_topico"]["Insert"][] = [];
    const usar = (url: string) => p.links[url] !== "quebrado" || !escolhas.trocarQuebrados;
    const todos = originais.flatMap((t) => t.links).filter((l) => usar(l.url));
    const unicos = [...new Map(todos.map((l) => [normalizarUrl(l.url), l])).entries()];
    const idPorUrl = new Map<string, string>();
    for (let i = 0; i < unicos.length; i += 100) {
      const parte = unicos.slice(i, i + 100);
      const ids = await gravarConteudos(fonte!.id, parte.map(([u, l]) => ({ idExterno: u, url: l.url, titulo: l.titulo, tipo: l.tipo })), usuario);
      parte.forEach(([u], j) => { if (ids[j]) idPorUrl.set(u, ids[j]); });
    }
    originais.forEach((t, i) => {
      const bons = t.links.filter((l) => usar(l.url));
      if (!bons.length || bons.length < t.links.length) semMaterial.push(topicos[i]);
      if (t.questoes.length) questoes.push({ topico: topicos[i], textos: t.questoes });
      const vistos = new Set<string>();
      bons.forEach((l, ordem) => {
        const cid = idPorUrl.get(normalizarUrl(l.url));
        if (!cid || vistos.has(cid)) return;
        vistos.add(cid);
        ligar.push({ conteudo_id: cid, topico_id: topicos[i], papel: l.tipo === "exercicio" ? "pratica" : l.tipo === "curso" || l.tipo === "livro" ? "extra" : "explicacao", origem: "manual", ordem: ordem + 1 });
      });
    });
    for (let i = 0; i < ligar.length; i += 500) {
      const { error } = await db.from("conteudo_topico").insert(ligar.slice(i, i + 500));
      if (error) throw new Error(`ligar conteúdos: ${error.message}`);
    }
    const suspeitos = Object.entries(p.links).filter(([, e]) => e === "suspeito").flatMap(([u]) => idPorUrl.get(normalizarUrl(u)) ?? []);
    for (let i = 0; i < suspeitos.length; i += 100) await db.from("conteudo").update({ status: "suspeito" }).in("id", suspeitos.slice(i, i + 100)).eq("privado", true);
    return { trilha, buscar: escolhas.buscar || escolhas.trocarQuebrados ? semMaterial : [], questoes: escolhas.completar && iaLigada() ? questoes : [] };
  } catch (e) {
    await db.from("trilha").delete().eq("id", trilha);
    throw e;
  }
}

/** Depois da resposta: procura o que falta e cria os gabaritos, dentro do limite diário do aluno. */
export async function completarImportacao(usuario: string, r: { trilha: string; buscar: string[]; questoes: { topico: string; textos: string[] }[] }, publico: string) {
  const db = createAdminClient();
  try { await solicitarBusca(r.buscar, publico, 5); for (let i = 0; i < 6 && (await processarFila(8)).length; i++); } catch (e) { console.error("busca da importação", (e as Error).message); }
  for (const q of r.questoes) {
    for (let i = 0; i < q.textos.length; i += 5) {
      const { data: pode } = await db.rpc("consumir_ia", { p_usuario: usuario, p_recurso: "questoes", p_limite: LIMITES_IA.questoes });
      if (!pode) return;
      const parte = q.textos.slice(i, i + 5);
      try { await gerarQuestoes(q.topico, parte.length, parte); } catch (e) { console.error("gabarito da importação", (e as Error).message); }
    }
  }
  const { data } = await db.from("topico").select("id, modulo!inner(trilha_id)").eq("modulo.trilha_id", r.trilha);
  for (const t of data ?? []) await recalcularRanking(t.id);
}
