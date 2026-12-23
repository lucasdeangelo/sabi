import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { TelaCiclo } from "@/components/ciclo";
import { FormLembrar } from "@/components/ciclo-cliente";
import { carregarTopico, rotaEtapa } from "@/lib/dados/trilha";

export const metadata: Metadata = { title: "Lembrar" };

export default async function Lembrar({ params }: PageProps<"/topicos/[id]/lembrar">) {
  const t = await carregarTopico((await params).id);
  if (!t.ciclo || t.ciclo.etapa < 3) redirect(rotaEtapa(t.topico.id, t.ciclo?.etapa ?? 1));
  return (
    <TelaCiclo etapa={3} topico={t.topico.titulo} modulo={`Módulo ${t.modulo.ordem} · ${t.modulo.titulo}`} voltar={`/trilhas/${t.trilha.id}`} titulo="Escreva o que você lembra" texto="Explique com suas palavras, como se fosse para um amigo. O material fica escondido até você terminar.">
      <FormLembrar topico={t.topico.id} inicial={t.ciclo.resumo ?? ""} />
    </TelaCiclo>
  );
}
