import type { Metadata } from "next";
import Link from "next/link";

import { Icone } from "@/components/icone";
import { Aviso, LinkBotao, Vazio } from "@/components/ui";
import { plural, resumoRevisoes, revisoesDeHoje } from "@/lib/dados/revisoes";
import { diasEntre, semanaCurta } from "@/lib/domain/datas";

export const metadata: Metadata = { title: "Revisões" };

export default async function Revisoes({ searchParams }: PageProps<"/revisoes">) {
  const { feito } = await searchParams;
  const r = await revisoesDeHoje();
  const maior = Math.max(1, ...r.dias.map((d) => d.n));
  const comecar = r.topicos[0] ? `/revisoes/topico/${r.topicos[0].topico_id}` : "/revisoes/cartoes";
  return (
    <div className="flex flex-col gap-2.5">
      <header className="pt-2"><h1 className="titulo text-[26px]">Revisões</h1><p className="text-sm text-suave">{r.total ? `Hoje · ${resumoRevisoes(r.topicos.length, r.cartoes)} · ~${r.minutos} min` : "Tudo em dia"}</p></header>
      {feito && !r.total && <Aviso tom="verde">Revisões de hoje feitas. É assim que o assunto fica.</Aviso>}
      {r.total > 0 ? <>
        <p className="flex items-start gap-2 text-[13px] leading-snug text-texto"><Icone nome="trocar" tam={16} className="mt-0.5 shrink-0 text-agua" />A ordem mistura módulos de propósito: alternar assuntos dá mais trabalho e fixa melhor.</p>
        <ul className="flex flex-col gap-2.5">
          {r.topicos.map((t) => { const atraso = diasEntre(t.proxima, r.dia); return <li key={t.topico_id}><Link href={`/revisoes/topico/${t.topico_id}`} className="cartao flex items-center gap-3 px-3.5 py-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-agua-clara font-titulo text-[15px] font-bold text-agua">M{t.topico.modulo.ordem}</span><span className="flex min-w-0 flex-1 flex-col"><span className="text-[15px] font-semibold">{t.topico.titulo}</span><span className="text-xs text-suave">Tópico · revisão {t.degrau + 1} de 4</span></span><span className={`shrink-0 text-xs font-bold ${atraso ? "text-coral-texto" : "text-agua"}`}>{atraso ? `${plural(atraso, "dia", "dias")} de atraso` : "Hoje"}</span></Link></li>; })}
          {r.cartoes > 0 && <li><Link href="/revisoes/cartoes" className="cartao flex items-center gap-3 px-3.5 py-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sol-claro font-titulo text-[15px] font-bold text-sol-texto">{r.cartoes}</span><span className="flex flex-1 flex-col"><span className="text-[15px] font-semibold">Seus cartões</span><span className="text-xs text-suave">Das lacunas que você marcou</span></span><span className="text-xs font-bold text-agua">Hoje</span></Link></li>}
        </ul>
      </> : <Vazio titulo="Nada para revisar hoje" texto="Conclua um tópico e ele aparece aqui no dia certo: 1, 3, 7 e 21 dias depois."><LinkBotao href="/inicio">Voltar ao estudo</LinkBotao></Vazio>}
      <section aria-label="Próximos 7 dias" className="cartao flex flex-col gap-2.5 px-4 py-3.5"><div className="flex justify-between"><h2 className="font-titulo text-[15px] font-bold">Próximos 7 dias</h2><span className="text-xs font-semibold text-suave">tópicos + cartões</span></div>
        <ul className="grid h-24 grid-cols-7 items-end gap-2">{r.dias.map((d) => <li key={d.dia} className="flex flex-col items-center gap-1 text-[11px] font-semibold"><span className="text-texto">{d.n}</span><span aria-hidden className="w-full rounded-md bg-[#7ccfd2]" style={{ height: 4 + (d.n / maior) * 48 }} /><span className="text-suave">{semanaCurta(d.dia)}</span></li>)}</ul></section>
      {r.total > 0 && <LinkBotao href={comecar}>Começar revisão</LinkBotao>}
    </div>
  );
}
