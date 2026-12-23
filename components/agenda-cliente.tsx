"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Enviar, Folha, Formulario } from "@/components/cliente";
import { Icone } from "@/components/icone";
import { Voltar } from "@/components/ui";
import { criarLembrete } from "@/lib/acoes/pessoal";

function NovoLembrete({ dia }: { dia: string }) {
  return (
    <Folha titulo="Novo lembrete" classe="flex h-11 items-center gap-1.5 rounded-xl bg-agua px-3.5 font-titulo text-[15px] font-semibold text-white shadow-botao" gatilho={<><Icone nome="mais" tam={14} peso={3} />Lembrete</>}>
      <Formulario acao={criarLembrete} className="mt-3 flex flex-col gap-3.5">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">O que lembrar<input name="titulo" className="campo" required maxLength={120} placeholder="Ex.: revisar notas de funções" /></label>
        <div className="grid grid-cols-2 gap-3"><label className="flex flex-col gap-1.5 text-sm font-semibold">Dia<input name="dia" type="date" className="campo" required defaultValue={dia} key={dia} /></label><label className="flex flex-col gap-1.5 text-sm font-semibold">Hora<input name="hora" type="time" className="campo" required defaultValue="19:00" /></label></div>
        <Enviar ocupado="Salvando…">Salvar lembrete</Enviar>
      </Formulario>
    </Folha>
  );
}

export type DiaDoMes = { dia: string; nome: string; estudou: boolean; pontos: string[]; doMes: boolean };

/** O mês inteiro já veio do servidor: tocar em um dia só troca o que aparece embaixo. */
export function MesDaAgenda({ mes, dias, inicial, hoje, antes, depois, resumo, listas }: { mes: string; dias: DiaDoMes[]; inicial: string; hoje: string; antes: string; depois: string; resumo: ReactNode; listas: Record<string, ReactNode> }) {
  const [dia, setDia] = useState(inicial);
  const escolhido = dias.find((d) => d.dia === dia);
  return (
    <>
      <header className="flex h-14 items-center gap-3.5"><Voltar href="/inicio" /><h1 className="titulo flex-1 text-[26px]">Agenda</h1><NovoLembrete dia={dia} /></header>
      {resumo}
      <section aria-label={`Calendário de ${mes}`} className="cartao mt-3 px-3 py-3.5">
        <div className="flex items-center justify-between px-1"><h2 className="font-titulo text-[17px] font-semibold">{mes}</h2><span className="flex gap-1.5">{([[antes, "Mês anterior", "voltar"], [depois, "Próximo mês", "avancar"]] as const).map(([d, n, i]) => <Link key={d} href={`/agenda?dia=${d}`} prefetch aria-label={n} scroll={false} className="flex size-11 items-center justify-center rounded-[10px] bg-fundo"><Icone nome={i} tam={14} peso={2.6} /></Link>)}</span></div>
        <div aria-hidden className="mt-2 grid grid-cols-7 text-center text-xs font-semibold text-suave">{[..."DSTQQSS"].map((d, i) => <span key={i}>{d}</span>)}</div>
        <div className="mt-1.5 grid grid-cols-7 gap-y-0.5">{dias.map((d) => !d.doMes ? <span key={d.dia} /> : (
          <button key={d.dia} type="button" aria-label={`${d.nome}${d.estudou ? ", estudou" : ""}${d.pontos.length ? ", tem compromisso" : ""}`} aria-current={d.dia === dia ? "date" : undefined} onClick={() => { setDia(d.dia); window.history.replaceState(null, "", `/agenda?dia=${d.dia}`); }} className="flex h-11 flex-col items-center justify-center gap-[3px]">
            <span className={clsx("flex h-7 w-8 items-center justify-center rounded-[10px] font-titulo text-[15px] font-semibold", d.dia === dia ? "bg-agua text-white" : d.estudou ? "bg-agua-clara text-agua" : d.dia === hoje && "ring-[1.5px] ring-agua")}>{Number(d.dia.slice(8))}</span>
            <span className="flex h-[5px] gap-0.5">{d.pontos.map((c) => <span key={c} className={`size-[5px] rounded-full ${c}`} />)}</span>
          </button>))}</div>
      </section>
      <h2 className="mt-5 font-titulo text-lg font-bold">{escolhido?.nome}</h2>
      <ul className="mt-2.5 flex flex-col gap-2">{listas[dia] ?? <li className="cartao px-4 py-5 text-center text-[15px] text-texto">Nada marcado para este dia.</li>}</ul>
    </>
  );
}
