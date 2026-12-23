import "server-only";

import { notFound } from "next/navigation";
import { cache } from "react";

import { requireAluno } from "@/lib/auth/session";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const exigirId = (id: string) => { if (!UUID.test(id)) notFound(); return id; };

const porOrdem = <T extends { ordem: number }>(a: T, b: T) => a.ordem - b.ordem;
const total = (x: { count: number }[] | null | undefined) => x?.[0]?.count ?? 0;

export type SituacaoTopico = "feito" | "atual" | "depois";

// Questões vêm por id, não por count: o aluno não tem leitura da tabela inteira (o gabarito fica de fora).
export const carregarTrilha = cache(async (id: string) => {
  exigirId(id);
  const { db, aluno } = await requireAluno();
  const { data: t, error } = await db.from("trilha")
    .select("*, modulo(id, titulo, ordem, porque, area, topico(id, titulo, descricao, ordem, minutos_estimados, conteudo_topico(count), questao(id)))")
    .eq("id", id).maybeSingle();
  if (error) throw new Error(`Falha ao ler a trilha: ${error.message}`);
  if (!t) notFound();
  const ids = t.modulo.flatMap((m) => m.topico.map((x) => x.id));
  const [{ data: ciclos }, { data: inscricao }, { data: baus }] = await Promise.all([
    db.from("ciclo").select("topico_id, etapa, concluido_em").in("topico_id", ids),
    db.from("trilha_aluno").select("*").eq("trilha_id", id).eq("usuario_id", aluno.id).maybeSingle(),
    db.from("recompensa").select("chave").in("chave", t.modulo.map((m) => `modulo:${m.id}`)),
  ]);
  const ciclo = new Map((ciclos ?? []).map((c) => [c.topico_id, c]));
  const abertos = new Set((baus ?? []).map((b) => b.chave));
  let achouAtual = false;
  const modulos = t.modulo.sort(porOrdem).map((m) => {
    const topicos = m.topico.sort(porOrdem).map((x) => {
      const c = ciclo.get(x.id);
      const feito = Boolean(c?.concluido_em);
      const situacao: SituacaoTopico = feito ? "feito" : achouAtual ? "depois" : "atual";
      if (situacao === "atual") achouAtual = true;
      return {
        id: x.id, titulo: x.titulo, descricao: x.descricao, minutos: x.minutos_estimados ?? 60, etapa: c?.etapa ?? 0, situacao,
        conteudos: total(x.conteudo_topico), questoes: x.questao.length,
      };
    });
    return {
      id: m.id, titulo: m.titulo, ordem: m.ordem, porque: m.porque, area: m.area, topicos,
      completo: topicos.length > 0 && topicos.every((x) => x.situacao === "feito"), bauAberto: abertos.has(`modulo:${m.id}`),
    };
  });
  const topicos = modulos.flatMap((m) => m.topicos);
  const feitos = topicos.filter((x) => x.situacao === "feito").length;
  const { modulo: _omitido, ...trilha } = t;
  void _omitido;
  return {
    trilha, inscricao, modulos, topicos, feitos, minha: t.criada_por === aluno.id,
    pct: topicos.length ? Math.round((feitos / topicos.length) * 100) : 0,
    atual: topicos.find((x) => x.situacao === "atual") ?? null,
    conteudos: topicos.reduce((n, x) => n + x.conteudos, 0), questoes: topicos.reduce((n, x) => n + x.questoes, 0),
  };
});
export type TrilhaCarregada = Awaited<ReturnType<typeof carregarTrilha>>;

export const carregarTopico = cache(async (id: string) => {
  exigirId(id);
  const { db, aluno } = await requireAluno();
  const { data: t, error } = await db.from("topico")
    .select("id, titulo, descricao, dicas, minutos_estimados, modulo!inner(id, titulo, ordem, trilha!inner(id, titulo, publico, nivel, origem)), pergunta_guia(texto, ordem), questao(id)")
    .eq("id", id).maybeSingle();
  if (error) throw new Error(`Falha ao ler o tópico: ${error.message}`);
  if (!t) notFound();
  const [{ data: ligados }, { data: ciclo }, { data: feitos }] = await Promise.all([
    db.from("conteudo_topico").select("papel, pontuacao, conteudo!inner(id, titulo, url, tipo, duracao_seg, autor_nome, status, descricao, fonte(slug, nome))").eq("topico_id", id)
      .order("pontuacao", { ascending: false, nullsFirst: false }).limit(60),
    db.from("ciclo").select("*").eq("topico_id", id).eq("usuario_id", aluno.id).maybeSingle(),
    db.from("interacao").select("conteudo_id").eq("topico_id", id).eq("tipo", "concluido"),
  ]);
  const concluidos = new Set((feitos ?? []).map((f) => f.conteudo_id));
  const { modulo, pergunta_guia, questao, ...topico } = t;
  return {
    topico, modulo: { id: modulo.id, titulo: modulo.titulo, ordem: modulo.ordem }, trilha: modulo.trilha, ciclo,
    perguntas: pergunta_guia.sort(porOrdem).map((p) => p.texto), questoes: questao.length,
    conteudos: (ligados ?? []).filter((l) => l.conteudo.status !== "quebrado").map((l) => ({ ...l.conteudo, papel: l.papel, pontuacao: l.pontuacao, feito: concluidos.has(l.conteudo.id) })),
  };
});
export type ConteudoDoTopico = Awaited<ReturnType<typeof carregarTopico>>["conteudos"][number];

export const ETAPAS = ["ativar", "estudar", "lembrar", "conferir"] as const;
export const rotaEtapa = (topico: string, etapa: number, concluido = false) =>
  concluido ? `/topicos/${topico}` : `/topicos/${topico}/${ETAPAS[Math.min(Math.max(etapa, 1), 4) - 1]}`;
