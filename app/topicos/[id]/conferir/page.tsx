import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { TelaCiclo } from "@/components/ciclo";
import { FormConferir } from "@/components/ciclo-cliente";
import { LinhaConteudo } from "@/components/conteudos";
import { carregarTopico, rotaEtapa } from "@/lib/dados/trilha";
import { diaExtenso, hoje, somarDias } from "@/lib/domain/datas";

export const metadata: Metadata = { title: "Conferir" };

export default async function Conferir({ params }: PageProps<"/topicos/[id]/conferir">) {
  const t = await carregarTopico((await params).id);
  if (!t.ciclo || t.ciclo.etapa < 4) redirect(rotaEtapa(t.topico.id, t.ciclo?.etapa ?? 1));
  if (t.ciclo.concluido_em) redirect(`/topicos/${t.topico.id}/concluida`);
  const material = t.conteudos.filter((c) => c.feito).slice(0, 5);
  return (
    <TelaCiclo etapa={4} topico={t.topico.titulo} modulo={`Módulo ${t.modulo.ordem} · ${t.modulo.titulo}`} voltar={`/trilhas/${t.trilha.id}`} titulo="Compare e marque as lacunas" texto="Abra o material de novo e veja o que faltou no seu texto.">
      {(material.length ? material : t.conteudos.slice(0, 3)).length > 0 && <details className="cartao px-4 py-3"><summary className="font-titulo text-[15px] font-bold">Rever o material</summary><ul className="mt-2.5 flex flex-col gap-2">{(material.length ? material : t.conteudos.slice(0, 3)).map((c) => <LinhaConteudo key={c.id} c={c} topico={t.topico.id} />)}</ul></details>}
      <FormConferir topico={t.topico.id} perguntas={t.perguntas} resumo={t.ciclo.resumo ?? ""} amanha={`amanhã, ${diaExtenso(somarDias(hoje(), 1))}`} />
    </TelaCiclo>
  );
}
