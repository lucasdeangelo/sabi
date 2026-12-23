import type { Metadata } from "next";

import { FormNota } from "@/components/pessoal-cliente";
import { Cabecalho, Tela } from "@/components/ui";
import { minhasTrilhas } from "@/lib/dados/estudo";

export const metadata: Metadata = { title: "Nova nota" };

export default async function NovaNota({ searchParams }: PageProps<"/notas/nova">) {
  const p = await searchParams;
  const txt = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
  return <Tela><Cabecalho voltar="/notas" fechar titulo="Nova nota" /><FormNota trilhas={(await minhasTrilhas()).filter((t) => t.situacao === "pronta")} inicial={{ titulo: txt(p.titulo, 120), texto: "", cor: "sol", trilha: txt(p.trilha, 36) }} /></Tela>;
}
