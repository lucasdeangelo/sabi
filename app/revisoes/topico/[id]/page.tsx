import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { RevisarTopico } from "@/components/revisao-cliente";
import { Barra, Selo, Tela, Voltar } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { diaDeHoje } from "@/lib/dados/estudo";
import { revisoesDeHoje } from "@/lib/dados/revisoes";
import { carregarTopico } from "@/lib/dados/trilha";
import { hoje } from "@/lib/domain/datas";
import type { Dominio } from "@/lib/domain/revisao";

export const metadata: Metadata = { title: "Revisão" };

export default async function RevisaoTopico({ params }: PageProps<"/revisoes/topico/[id]">) {
  const t = await carregarTopico((await params).id);
  const { db } = await requireAluno();
  const [{ data: r }, fila, dia] = await Promise.all([db.from("revisao_topico").select("*").eq("topico_id", t.topico.id).maybeSingle(), revisoesDeHoje(), diaDeHoje()]);
  if (!r || r.proxima > hoje()) redirect("/revisoes");
  const total = fila.total + dia.revisoes;
  return (
    <Tela>
      <header className="flex min-h-14 items-center gap-3.5"><Voltar href="/revisoes" fechar /><div className="flex flex-1 flex-col gap-1.5"><span className="flex items-baseline justify-between"><span className="font-titulo text-[17px] font-bold">Revisão</span><span className="text-[13px] font-semibold text-suave">{dia.revisoes + 1} de {total}</span></span><Barra pct={(dia.revisoes / total) * 100} rotulo="Revisões de hoje" cor="bg-agua" /></div></header>
      <div className="mt-3 flex flex-col items-start gap-1"><Selo>Módulo {t.modulo.ordem} · revisão {r.degrau + 1} de 4</Selo><h1 className="font-titulo text-[22px] leading-tight font-bold">{t.topico.titulo}</h1></div>
      <RevisarTopico key={t.topico.id} id={t.topico.id} resumo={t.ciclo?.resumo ?? "Você não escreveu um resumo no estudo. Compare com o material do tópico."} estado={{ degrau: r.degrau, seguidas: r.seguidas, dominio: r.dominio as Dominio }} />
    </Tela>
  );
}
