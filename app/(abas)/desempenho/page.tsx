import clsx from "clsx";
import type { Metadata } from "next";
import Link from "next/link";

import { Barra, Vazio, Voltar } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { duracao, hoje, inicioDaSemana, semanaCurta, somarDias } from "@/lib/domain/datas";
import { minutosDaMeta } from "@/lib/domain/progresso";

export const metadata: Metadata = { title: "Desempenho" };

export default async function Desempenho({ searchParams }: PageProps<"/desempenho">) {
  const { db, perfil } = await requireAluno();
  const mes = (await searchParams).periodo === "mes";
  const dia = hoje(), de = mes ? somarDias(dia, -29) : inicioDaSemana(dia), n = mes ? 30 : 7;
  const [{ data: dias }, { data: resp }] = await Promise.all([
    db.from("dia_estudo").select("*").gte("dia", de),
    db.from("resposta").select("correta, questao!inner(topico!inner(modulo!inner(area, trilha!inner(area))))").gte("criado_em", `${de}T03:00:00Z`).limit(3000),
  ]);
  const por = new Map((dias ?? []).map((d) => [d.dia, d]));
  const soma = (k: "minutos" | "questoes" | "acertos") => (dias ?? []).reduce((s, d) => s + d[k], 0);
  const meta = minutosDaMeta(perfil.meta_xp), questoes = soma("questoes");
  const barras = Array.from({ length: n }, (_, i) => { const d = somarDias(de, i); return { d, m: por.get(d)?.minutos ?? 0 }; });
  const teto = Math.max(meta * 1.25, ...barras.map((b) => b.m));
  const areas = new Map<string, { n: number; ok: number }>();
  for (const r of resp ?? []) { const a = r.questao.topico.modulo.area ?? r.questao.topico.modulo.trilha.area ?? "Geral"; const x = areas.get(a) ?? { n: 0, ok: 0 }; x.n++; if (r.correta) x.ok++; areas.set(a, x); }
  const lista = [...areas].map(([a, x]) => ({ a, n: x.n, pct: Math.round((x.ok / x.n) * 100) })).sort((x, y) => y.pct - x.pct);
  const media = questoes ? Math.round((soma("acertos") / questoes) * 100) : 0;
  const fraca = lista.length > 1 && lista.at(-1)!.n >= 5 && lista.at(-1)!.pct < media ? lista.at(-1)! : null;
  return (
    <>
      <header className="flex h-14 items-center gap-3.5"><Voltar href="/perfil" /><h1 className="titulo flex-1 text-2xl">Desempenho</h1><nav aria-label="Período" className="flex h-10 rounded-[10px] bg-trilho p-[3px]">{[["Semana", false], ["Mês", true]].map(([t, m]) => <Link key={String(t)} href={m ? "/desempenho?periodo=mes" : "/desempenho"} aria-current={mes === m ? "true" : undefined} className={clsx("flex items-center rounded-lg px-2.5 text-[13px] font-semibold", mes === m ? "bg-white shadow-cartao" : "text-texto")}>{t}</Link>)}</nav></header>
      <dl className="mt-3 grid grid-cols-3 gap-2">{[[duracao(soma("minutos")), "estudados"], [questoes ? `${media}%` : "–", "de acertos"], [questoes, "questões"]].map(([v, r]) => <div key={r} className="cartao flex flex-col-reverse p-3"><dt className="text-xs text-suave">{r}</dt><dd className="font-titulo text-xl font-bold">{v}</dd></div>)}</dl>
      <section aria-label="Tempo de estudo por dia" className="cartao mt-3 px-4 pt-3.5 pb-3"><div className="flex items-baseline justify-between"><h2 className="font-titulo text-[15px] font-bold">Tempo por dia</h2><span className="text-xs text-suave">meta: {meta} min</span></div>
        <div className="relative mt-3 h-[110px]"><span aria-hidden className="absolute inset-x-0 border-t-[1.5px] border-dashed border-borda" style={{ bottom: (meta / teto) * 110 }} /><ul className={clsx("flex h-full items-end justify-between", mes ? "gap-[3px]" : "gap-2")}>{barras.map((b) => <li key={b.d} title={`${b.m} min`} className={clsx("relative flex-1 rounded-t-md", b.m >= meta ? "bg-agua" : b.m ? "bg-[#7fd3d6]" : "bg-trilho")} style={{ height: b.m ? Math.max(6, (b.m / teto) * 110) : 4 }}><span className="sr-only">{semanaCurta(b.d)}: {b.m} minutos</span></li>)}</ul></div>
        {!mes && <div aria-hidden className="mt-1.5 flex justify-between gap-2 text-center text-xs font-semibold text-suave">{barras.map((b) => <span key={b.d} className="flex-1">{semanaCurta(b.d)[0]}</span>)}</div>}
      </section>
      {lista.length > 0 ? <><h2 className="mt-5 font-titulo text-lg font-bold">Acertos por área</h2><ul className="cartao mt-2.5 px-4 py-1">{lista.map((x) => <li key={x.a} className="flex items-center gap-3 border-b border-linha py-2.5 last:border-0"><span className="w-[120px] text-sm font-semibold">{x.a}</span><Barra pct={x.pct} rotulo={x.a} cor={x.pct >= 70 ? "bg-agua" : "bg-sol"} fundo="bg-cinza" className="h-2 flex-1" /><span className="w-10 text-right font-titulo text-sm font-bold">{x.pct}%</span></li>)}</ul></> : <Vazio titulo="Sem questões no período" texto="Faça um simulado para ver seus acertos por área." />}
      {fraca && <section className="mt-3 flex items-center gap-3 rounded-2xl bg-sol-claro px-4 py-3.5"><p className="flex-1 text-sm leading-snug text-[#5c3d00]"><b>{fraca.a}</b> está abaixo da sua média. Que tal um simulado focado?</p><Link href={`/simulado?area=${encodeURIComponent(fraca.a)}`} className="flex h-10 shrink-0 items-center rounded-[10px] bg-tinta px-3.5 font-titulo text-sm font-semibold text-white">Treinar</Link></section>}
    </>
  );
}
