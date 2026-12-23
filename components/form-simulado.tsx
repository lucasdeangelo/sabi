"use client";

import { useState } from "react";

import { Enviar, Escolha, Fichas, Formulario, Interruptor } from "@/components/cliente";
import { montarSimulado } from "@/lib/acoes/questoes";
import { duracao } from "@/lib/domain/datas";
import { XP } from "@/lib/domain/progresso";

export function FormSimulado({ areas, inicial }: { areas: { area: string; total: number }[]; inicial?: string }) {
  const [sel, setSel] = useState(inicial ? [inicial] : [areas[0].area]);
  const [qtd, setQtd] = useState("10");
  const total = areas.filter((a) => sel.includes(a.area)).reduce((n, a) => n + a.total, 0);
  const n = Math.min(Number(qtd), total);
  return (
    <Formulario passagem="questao" acao={montarSimulado} className="mt-4 flex flex-1 flex-col gap-2">
      <h2 className="text-sm font-semibold text-texto">Áreas</h2>
      <Fichas nome="areas" rotulo="Áreas" multipla inicial={sel} onChange={setSel} opcoes={areas.map((a) => ({ valor: a.area, titulo: `${a.area} (${a.total})` }))} />
      <h2 className="mt-4 text-sm font-semibold text-texto">Número de questões</h2>
      <Escolha nome="qtd" rotulo="Número de questões" grade inicial={qtd} onChange={setQtd} opcoes={["5", "10", "20", "45"].map((v) => ({ valor: v, titulo: `${v} questões` }))} />
      {total > 0 && total < Number(qtd) && <p className="text-[13px] text-suave">Há {total} questões nessas áreas por enquanto. O simulado usa todas.</p>}
      <div className="cartao mt-4 px-4 py-1"><Interruptor nome="cronometro" titulo="Cronometrado" desc="3 min por questão, como na prova" inicial /><div className="border-t border-linha" /><Interruptor nome="noFim" titulo="Gabarito só no final" desc="Sem correção a cada questão" inicial /></div>
      <div className="mt-auto flex flex-col gap-3 pt-6"><p className="flex justify-center gap-4 text-[13px] font-semibold text-texto"><span>{n} questões</span><span>~{duracao(n * 3)}</span><span className="text-sol-texto">até +{n * XP.questao} XP</span></p><Enviar disabled={!n} ocupado="Montando…">Começar simulado</Enviar></div>
    </Formulario>
  );
}
