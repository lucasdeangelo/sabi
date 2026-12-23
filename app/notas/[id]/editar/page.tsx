import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FormNota } from "@/components/pessoal-cliente";
import { Cabecalho, Tela } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { minhasTrilhas } from "@/lib/dados/estudo";
import { exigirId } from "@/lib/dados/trilha";
import type { CorNota } from "@/lib/domain/notas";

export const metadata: Metadata = { title: "Editar nota" };

export default async function EditarNota({ params }: PageProps<"/notas/[id]/editar">) {
  const { db } = await requireAluno();
  const id = exigirId((await params).id);
  const { data: n } = await db.from("nota").select("titulo, texto, cor, trilha_id").eq("id", id).maybeSingle();
  if (!n) notFound();
  return <Tela><Cabecalho voltar={`/notas/${id}`} fechar titulo="Editar nota" /><FormNota id={id} trilhas={(await minhasTrilhas()).filter((t) => t.situacao === "pronta")} inicial={{ titulo: n.titulo, texto: n.texto, cor: n.cor as CorNota, trilha: n.trilha_id ?? "" }} /></Tela>;
}
