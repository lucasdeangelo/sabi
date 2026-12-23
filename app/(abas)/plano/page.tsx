import clsx from "clsx";
import type { Metadata } from "next";
import Link from "next/link";

import { Icone, type NomeIcone } from "@/components/icone";
import { Quadro, Vazio, Voltar, LinkBotao, type Tom } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { diaDeHoje, minhasTrilhas } from "@/lib/dados/estudo";
import { plural, resumoRevisoes, revisoesDeHoje } from "@/lib/dados/revisoes";
import { carregarTrilha, rotaEtapa } from "@/lib/dados/trilha";
import { diasEntre, duracao, hoje, inicioDaSemana, somarDias } from "@/lib/domain/datas";
import { minutosDaMeta } from "@/lib/domain/progresso";

export const metadata: Metadata = { title: "Plano de estudos" };
const OBJETIVO: Record<string, string> = { vestibular: "Vestibular e ENEM", concurso: "Concurso público", faculdade: "Graduação", livre: "Aprender algo novo" };

export default async function Plano() {
  const { db, perfil } = await requireAluno();
  const dia = hoje(), seg = inicioDaSemana(dia);
  const [trilhas, rev, feitoHoje, { data: semana }, { data: topicosHoje }] = await Promise.all([
    minhasTrilhas(), revisoesDeHoje(), diaDeHoje(), db.from("dia_estudo").select("dia, minutos, meta_batida, xp").gte("dia", seg),
    db.from("ciclo").select("topico_id, topico(titulo)").gte("concluido_em", `${dia}T03:00:00Z`),
  ]);
  const prontas = trilhas.filter((t) => t.situacao === "pronta").slice(0, 3);
  const cargas = await Promise.all(prontas.map((t) => carregarTrilha(t.id)));
  const meta = minutosDaMeta(perfil.meta_xp), min = (semana ?? []).reduce((n, d) => n + d.minutos, 0);
  const pct = Math.min(100, Math.round((min / (meta * 6)) * 100));
  const prova = trilhas.find((t) => t.data_prova && t.data_prova >= dia)?.data_prova;
  type Tarefa = { titulo: string; meta: string; href: string; icone: NomeIcone; tom: Tom; feito: boolean };
  const tarefas: Tarefa[] = [
    ...(topicosHoje ?? []).map((t): Tarefa => ({ titulo: t.topico?.titulo ?? "Tópico", meta: "Tópico concluído", href: `/topicos/${t.topico_id}`, icone: "caminho", tom: "agua", feito: true })),
    ...(rev.total ? [{ titulo: "Revisões do dia", meta: `${resumoRevisoes(rev.topicos.length, rev.cartoes)} · ~${rev.minutos} min`, href: "/revisoes", icone: "cartoes", tom: "roxo", feito: false } satisfies Tarefa] : feitoHoje.revisoes ? [{ titulo: "Revisões do dia", meta: plural(feitoHoje.revisoes, "item revisado", "itens revisados"), href: "/revisoes", icone: "cartoes", tom: "roxo", feito: true } satisfies Tarefa] : []),
    ...cargas.flatMap((t): Tarefa[] => t.atual ? [{ titulo: t.atual.titulo, meta: `${t.trilha.titulo} · ~${t.atual.minutos} min`, href: rotaEtapa(t.atual.id, t.atual.etapa), icone: "caminho", tom: "agua", feito: false }] : []),
    ...(cargas.some((t) => t.questoes) ? [{ titulo: "Praticar questões", meta: feitoHoje.questoes ? `${plural(feitoHoje.questoes, "questão feita", "questões feitas")} hoje` : "10 questões · ~30 min", href: "/simulado", icone: "prancheta", tom: "sol", feito: feitoHoje.questoes >= 10 } satisfies Tarefa] : []),
  ];
  const estudou = new Set((semana ?? []).filter((d) => d.xp > 0 || d.minutos > 0).map((d) => d.dia));
  return (
    <>
      <header className="flex h-14 items-center gap-3.5"><Voltar href="/inicio" /><h1 className="titulo flex-1 text-2xl">Plano de estudos</h1><Link href="/objetivo" aria-label="Editar plano" className="flex size-11 items-center justify-center rounded-full border border-linha bg-white"><Icone nome="lapis" tam={18} /></Link></header>
      <section className="relative mt-3 overflow-hidden rounded-2xl bg-tinta px-[18px] py-4 text-white">
        <span aria-hidden className="absolute -top-10 -right-8 size-[140px] rounded-full bg-[#17383d]" />
        <p className="relative text-[13px] text-[#b9cbcd]">Seu objetivo</p>
        <div className="relative mt-0.5 flex items-baseline justify-between gap-2"><span className="font-titulo text-2xl font-bold">{perfil.prova || OBJETIVO[perfil.objetivo ?? "livre"]}</span>{prova && <span className="shrink-0 text-[13px] font-semibold text-sol">{plural(diasEntre(dia, prova), "dia", "dias")} até a prova</span>}</div>
        <div className="relative mt-3 flex items-center gap-2.5"><span aria-hidden className="h-2 flex-1 overflow-hidden rounded bg-white/20"><span className="block h-full rounded bg-agua-viva" style={{ width: `${pct}%` }} /></span><span className="text-[13px] font-semibold">{pct}% da semana</span></div>
        <p className="relative mt-2 text-[13px] text-[#b9cbcd]">{duracao(min)} de {duracao(meta * 6)} nesta semana · cerca de {meta} min por dia</p>
      </section>
      <ol aria-label="Semana" className="mt-4 grid grid-cols-7 gap-1.5">{Array.from({ length: 7 }, (_, i) => { const d = somarDias(seg, i), h = d === dia, ok = estudou.has(d); return <li key={d} aria-current={h ? "date" : undefined} className={clsx("flex h-[62px] flex-col items-center justify-center gap-0.5 rounded-xl border", h ? "border-agua bg-agua text-white" : "border-linha bg-white")}><span className="text-[11px] font-semibold">{"STQQSSD"[i]}</span><span className="font-titulo font-bold">{Number(d.slice(8))}</span><span className={clsx("size-[5px] rounded-full", ok ? (h ? "bg-white" : "bg-verde") : d < dia ? "bg-borda" : "bg-transparent")} />{ok && <span className="sr-only">estudou</span>}</li>; })}</ol>
      <div className="mt-5 flex items-baseline justify-between"><h2 className="font-titulo text-lg font-bold">Hoje</h2><span className="text-[13px] font-semibold text-suave">{tarefas.filter((t) => t.feito).length} de {plural(tarefas.length, "feita", "feitas")}</span></div>
      {tarefas.length ? <ul className="mt-2.5 flex flex-col gap-2">{tarefas.map((t, i) => <li key={i}><Link href={t.href} className="cartao flex min-h-16 items-center gap-3 px-3.5 py-2"><span className={clsx("flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-white", t.feito ? "border-verde bg-verde" : "border-borda")}>{t.feito && <Icone nome="certo" tam={12} peso={3.4} />}</span><Quadro icone={t.icone} tom={t.tom} tam={36} /><span className="flex min-w-0 flex-1 flex-col"><span className={clsx("text-[15px] leading-snug font-semibold", t.feito && "line-through")}>{t.titulo}</span><span className="truncate text-[13px] text-suave">{t.meta}</span></span><Icone nome="avancar" tam={16} className="text-suave" /></Link></li>)}</ul>
        : <Vazio titulo="Seu plano começa com uma trilha" texto="Escolha um tema e o plano do dia aparece aqui."><LinkBotao href="/explorar">Ver temas</LinkBotao></Vazio>}
    </>
  );
}
