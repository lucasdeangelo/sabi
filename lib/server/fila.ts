import "server-only";

import { createHash } from "node:crypto";

import { fontesDaBusca, topicoCoberto } from "@/lib/domain/cobertura";
import { pontuar } from "@/lib/domain/ranking";
import { normalizarUrl } from "@/lib/domain/urls";
import { CONECTORES, type ConteudoNovo } from "@/lib/server/conectores";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database, Json } from "@/lib/supabase/types";

type Item = Database["public"]["Tables"]["fila_busca"]["Row"];

const falhar = (contexto: string, erro: { message: string } | null) => {
  if (erro) throw new Error(`${contexto}: ${erro.message}`);
};

const fontesPorSlug = async () => {
  const { data, error } = await createAdminClient().from("fonte").select("id, slug");
  falhar("fontes", error);
  return new Map((data ?? []).map((f) => [f.slug, f.id]));
};

/** Coloca tópicos na fila de busca. Pedido repetido enquanto o anterior espera é ignorado pelo índice único. */
export async function solicitarBusca(topicos: string[], publico: string | null, prioridade = 1): Promise<void> {
  if (!topicos.length) return;
  const db = createAdminClient();
  const fontes = await fontesPorSlug();
  const slugs = fontesDaBusca(publico).filter((s) => {
    const chave = CONECTORES[s]?.chave;
    return !chave || Boolean(process.env[chave]);
  });
  const { data: esperando, error } = await db.from("fila_busca").select("topico_id, fonte_id").eq("status", "pendente").in("topico_id", topicos);
  falhar("fila", error);
  const ja = new Set((esperando ?? []).map((e) => `${e.topico_id}:${e.fonte_id}`));
  const novos = topicos.flatMap((topico_id) => slugs.map((s) => ({ topico_id, fonte_id: fontes.get(s)!, prioridade })))
    .filter((n) => !ja.has(`${n.topico_id}:${n.fonte_id}`));
  if (!novos.length) return;
  const { error: e } = await db.from("fila_busca").insert(novos);
  if (e && e.code !== "23505") falhar("fila", e);
}

/** Busca só o que ainda não tem material suficiente. */
export async function buscarSeFaltar(topicoId: string, publico: string | null): Promise<void> {
  const db = createAdminClient();
  const { data } = await db.from("conteudo_topico").select("papel, pontuacao, conteudo(status, oculto)").eq("topico_id", topicoId);
  const itens = (data ?? []).map((i) => ({ papel: i.papel, pontuacao: i.pontuacao, status: i.conteudo?.status ?? "quebrado", oculto: i.conteudo?.oculto ?? true }));
  if (topicoCoberto(itens)) return;
  const { count } = await db.from("fila_busca").select("id", { count: "exact", head: true }).eq("topico_id", topicoId);
  if (!count) await solicitarBusca([topicoId], publico);
}

export async function processarFila(qtd = 10) {
  const db = createAdminClient();
  const { data: itens, error } = await db.rpc("reservar_fila", { p_qtd: Math.min(qtd, 25) });
  falhar("reservar_fila", error);
  const slugPorId = new Map([...(await fontesPorSlug())].map(([slug, id]) => [id, slug]));
  const resultados: Record<string, unknown>[] = [];
  for (const item of (itens ?? []) as Item[]) {
    try {
      const r = await processarItem(item, slugPorId.get(item.fonte_id) ?? "");
      resultados.push(r);
      // Fontes gratuitas recusam pedidos em rajada.
      if ("cache" in r && !r.cache) await new Promise((ok) => setTimeout(ok, 800));
    } catch (e) {
      const erro = (e as Error).message.slice(0, 500);
      await db.from("fila_busca").update({
        // 429 = pedidos demais: basta esperar um pouco. Outros erros esperam mais.
        status: item.tentativas >= 4 ? "erro" : "pendente", erro, agendado_para: new Date(Date.now() + (erro.includes("respondeu 429") ? 3 * item.tentativas : 30) * 60_000).toISOString(),
      }).eq("id", item.id);
      resultados.push({ id: item.id, erro });
    }
  }
  return resultados;
}

async function processarItem(item: Item, slug: string) {
  const db = createAdminClient();
  const finalizar = (status: string, erro: string | null) => db.from("fila_busca").update({ status, erro }).eq("id", item.id);
  const conector = CONECTORES[slug];
  if (!conector) { await finalizar("erro", `fonte sem conector: ${slug}`); return { id: item.id, fonte: slug, status: "erro" }; }
  if (conector.chave && !process.env[conector.chave]) {
    await finalizar("erro", `falta ${conector.chave}`);
    return { id: item.id, fonte: slug, status: "sem_chave" };
  }

  const { data: termos } = await db.from("topico_termo").select("termo, tipo").eq("topico_id", item.topico_id);
  let incluir = (termos ?? []).filter((t) => t.tipo !== "excluir").sort((a, b) => Number(b.tipo === "principal") - Number(a.tipo === "principal")).map((t) => t.termo);
  const excluir = (termos ?? []).filter((t) => t.tipo === "excluir").map((t) => t.termo);
  if (!incluir.length) {
    const { data: tp, error } = await db.from("topico").select("titulo").eq("id", item.topico_id).single();
    falhar("tópico", error);
    incluir = [tp!.titulo];
  }
  const chave = createHash("sha256").update(JSON.stringify([slug, [...incluir].sort(), [...excluir].sort(), "pt"])).digest("hex");

  const { data: cache } = await db.from("consulta_cache").select("conteudo_ids").eq("fonte_id", item.fonte_id).eq("chave", chave)
    .gt("expira_em", new Date().toISOString()).maybeSingle();
  let ids = cache?.conteudo_ids ?? [];
  if (!cache) {
    for (const c of conector.cotas) {
      const { data: ok, error } = await db.rpc("consumir_cota", {
        p_fonte: item.fonte_id, p_balde: c.balde, p_qtd: c.unidades, p_limite: c.limite, p_fuso: c.fuso,
      });
      falhar("cota", error);
      if (!ok) {
        await db.from("fila_busca").update({
          status: "pendente", erro: "sem_cota", tentativas: Math.max(0, item.tentativas - 1),
          agendado_para: new Date(Date.now() + 6 * 3600_000).toISOString(),
        }).eq("id", item.id);
        return { id: item.id, fonte: slug, status: "sem_cota" };
      }
    }
    const { data: bloq } = await db.from("autor_confiavel").select("id_externo").eq("fonte_id", item.fonte_id).eq("peso", 0);
    const bloqueados = new Set((bloq ?? []).map((b) => b.id_externo));
    const novos = (await conector.buscar({ termos: incluir, excluir, idioma: "pt" })).filter((c) => !c.autorId || !bloqueados.has(c.autorId));
    ids = await gravarConteudos(item.fonte_id, novos);
    const { error } = await db.from("consulta_cache").upsert({
      fonte_id: item.fonte_id, chave, consulta: incluir.join(" | "), parametros: { excluir, idioma: "pt" }, conteudo_ids: ids,
      buscado_em: new Date().toISOString(), expira_em: new Date(Date.now() + conector.validadeDias * 86_400_000).toISOString(),
    }, { onConflict: "fonte_id,chave" });
    falhar("cache", error);
  }

  if (ids.length) {
    const { error } = await db.from("conteudo_topico").upsert(
      ids.map((id) => ({ conteudo_id: id, topico_id: item.topico_id, papel: conector.papel, origem: "auto" })),
      { onConflict: "conteudo_id,topico_id", ignoreDuplicates: true },
    );
    falhar("ligar conteúdo", error);
  }
  await recalcularRanking(item.topico_id);
  await finalizar("feito", null);
  return { id: item.id, fonte: slug, conteudos: ids.length, cache: Boolean(cache) };
}

/** Grava links e devolve os ids. Com `dono`, o que ainda não é público vira um registro só dele: o título que um aluno deu não aparece para outro. */
export async function gravarConteudos(fonteId: number, novos: ConteudoNovo[], dono?: string): Promise<string[]> {
  const db = createAdminClient();
  const porUrl = new Map(novos.map((n) => [normalizarUrl(n.url), n]));
  const urls = [...porUrl.keys()];
  if (!urls.length) return [];
  const externo = (u: string) => (dono ? `aluno:${createHash("sha256").update(`${dono}|${u}`).digest("hex")}` : porUrl.get(u)!.idExterno);
  const { data: existentes, error } = await db.from("conteudo").select("id, url_canonica, fonte_id").eq("privado", false).in("url_canonica", urls);
  falhar("conteúdos", error);
  const ids = new Map((existentes ?? []).map((c) => [c.url_canonica, c.id]));
  if (dono) {
    const { data: meus, error: e } = await db.from("conteudo").select("id, url_canonica").eq("fonte_id", fonteId).in("id_externo", urls.map(externo));
    falhar("links do aluno", e);
    for (const c of meus ?? []) if (!ids.has(c.url_canonica)) ids.set(c.url_canonica, c.id);
  }
  const agora = new Date().toISOString();
  for (const c of existentes ?? []) {
    const metricas = porUrl.get(c.url_canonica)?.metricas;
    if (metricas && c.fonte_id === fonteId) await db.from("conteudo").update({ metricas, metricas_em: agora }).eq("id", c.id);
  }
  const inserir = urls.filter((u) => !ids.has(u)).map((u) => {
    const n = porUrl.get(u)!;
    return {
      fonte_id: fonteId, id_externo: externo(u), url: n.url, url_canonica: u, titulo: n.titulo.slice(0, 500),
      descricao: n.descricao?.slice(0, 500) ?? null, tipo: n.tipo, idioma: n.idioma ?? null, duracao_seg: n.duracaoSeg ?? null,
      autor_id: n.autorId ?? null, autor_nome: n.autorNome ?? null, publicado_em: n.publicadoEm ?? null,
      metricas: n.metricas ?? {}, metricas_em: n.metricas ? agora : null, verificado_em: agora, privado: Boolean(dono),
    };
  });
  if (inserir.length) {
    const { data: criados, error: e } = await db.from("conteudo").upsert(inserir, { onConflict: "fonte_id,id_externo" }).select("id, url_canonica");
    falhar("gravar conteúdos", e);
    for (const c of criados ?? []) ids.set(c.url_canonica, c.id);
  }
  return urls.flatMap((u) => ids.get(u) ?? []);
}

/** Recalcula a nota dos conteúdos de um tópico, ou de todos. */
export async function recalcularRanking(topicoId?: string): Promise<number> {
  const db = createAdminClient();
  // A API devolve no máximo 1.000 linhas por pedido: lê em páginas, em ordem fixa.
  const itens: { conteudo_id: string; topico_id: string; pontuacao: number }[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await db.rpc("sinais_ranking", topicoId ? { p_topico: topicoId } : {}).order("topico_id").order("conteudo_id").range(de, de + 999);
    falhar("sinais_ranking", error);
    itens.push(...(data ?? []).map((s) => ({
      conteudo_id: s.conteudo_id, topico_id: s.topico_id, pontuacao: pontuar({ ...s, metricas: s.metricas as Record<string, unknown> | null }),
    })));
    if ((data ?? []).length < 1000) break;
  }
  for (let i = 0; i < itens.length; i += 1000) {
    const { error: e } = await db.rpc("gravar_pontuacoes", { p_itens: itens.slice(i, i + 1000) as unknown as Json });
    falhar("gravar_pontuacoes", e);
  }
  return itens.length;
}
