import type { Metadata } from "next";

import { TelaCiclo } from "@/components/ciclo";
import { Dicas, FormAtivar } from "@/components/ciclo-cliente";
import { Selo } from "@/components/ui";
import { carregarTopico } from "@/lib/dados/trilha";

export const metadata: Metadata = { title: "Ativar" };

export default async function Ativar({ params }: PageProps<"/topicos/[id]/ativar">) {
  const t = await carregarTopico((await params).id);
  const origem = { importada: "da trilha importada", ia: "criadas pelo Sabi", manual: "do tópico" }[t.trilha.origem] ?? "do tópico";
  return (
    <TelaCiclo etapa={1} topico={t.topico.titulo} modulo={`Módulo ${t.modulo.ordem} · ${t.modulo.titulo}`} voltar={`/trilhas/${t.trilha.id}`} titulo="Antes de abrir o material" texto="Tente responder sem consultar nada. Errar agora é esperado: tentar lembrar antes de estudar ajuda a fixar depois.">
      {t.perguntas.length > 0 && <section aria-label="Perguntas-guia" className="cartao flex flex-col gap-2.5 px-4 py-3.5"><div className="flex items-center justify-between"><h2 className="font-titulo text-[15px] font-bold">Perguntas-guia</h2><Selo tom="cinza">{origem}</Selo></div><ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm leading-snug">{t.perguntas.map((p) => <li key={p}>{p}</li>)}</ol></section>}
      <Dicas dicas={t.topico.dicas} />
      <FormAtivar topico={t.topico.id} inicial={t.ciclo?.ja_sei ?? ""} />
    </TelaCiclo>
  );
}
