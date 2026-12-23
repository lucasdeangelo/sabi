import "server-only";

import { notFound } from "next/navigation";

import { requireAluno } from "@/lib/auth/session";
import { exigirId } from "@/lib/dados/trilha";
import { parou } from "@/lib/server/geracao";

export async function carregarGeracao(id: string, tipo: "ia" | "importada") {
  const { db } = await requireAluno();
  const { data: g } = await db.from("geracao").select("*").eq("id", exigirId(id)).eq("tipo", tipo).maybeSingle();
  if (!g) notFound();
  return parou(g) ? { ...g, status: "erro", erro: "O trabalho parou no meio. Toque para continuar." } : g;
}

/** Trabalhos ainda abertos, para retomar. */
export async function geracoesAbertas(tipo: "ia" | "importada") {
  const { db } = await requireAluno();
  const { data } = await db.from("geracao").select("id, status, atualizado_em, pedido, trilha(titulo)").eq("tipo", tipo).neq("status", "salva").order("criado_em", { ascending: false }).limit(5);
  return (data ?? []).map((g) => ({ id: g.id, status: parou(g) ? "erro" : g.status, titulo: g.trilha?.titulo ?? (g.pedido as { nome?: string; resumo?: string })?.nome ?? (g.pedido as { resumo?: string })?.resumo ?? "Trilha nova" }));
}
