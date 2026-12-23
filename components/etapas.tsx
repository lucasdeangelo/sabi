import clsx from "clsx";

import { Icone } from "@/components/icone";
import { Mascote } from "@/components/mascote";
import { Barra } from "@/components/ui";

/** Lista de etapas de um trabalho em andamento. */
export function Etapas({ titulo, texto, itens, atual, progresso, cor = "roxo" }: { titulo: string; texto: string; itens: { titulo: string; desc: string }[]; atual: number; progresso?: { feito: number; total: number }; cor?: "roxo" | "agua" }) {
  return (
    <>
      <div className="mt-5 flex items-center gap-4"><Mascote tam={78} decorativo /><div><h1 className="titulo text-2xl leading-tight">{titulo}</h1><p className="mt-1 text-sm leading-snug text-texto">{texto}</p></div></div>
      <ol aria-label="Etapas" aria-live="polite" className="cartao mt-5 px-4">{itens.map((e, i) => { const feita = i < atual, agora = i === atual; return (
        <li key={e.titulo} aria-current={agora ? "step" : undefined} className="flex gap-3 border-b border-linha py-3.5 last:border-0"><span className={clsx("flex size-7 shrink-0 items-center justify-center rounded-full text-white", feita ? "bg-verde-vivo" : agora ? (cor === "roxo" ? "bg-roxo" : "bg-agua") : "border-2 border-borda")}>{feita ? <Icone nome="certo" tam={14} peso={3.2} /> : agora && <span className="size-2.5 animate-[pontinho_1.2s_infinite] rounded-full bg-white" />}</span>
          <span className="flex min-w-0 flex-1 flex-col"><span className={clsx("font-semibold", !feita && !agora && "text-suave")}>{e.titulo}{feita && <span className="sr-only"> (feita)</span>}</span><span className="text-[13px] leading-snug text-suave">{e.desc}</span>{agora && progresso && progresso.total > 0 && <Barra pct={(progresso.feito / progresso.total) * 100} rotulo={`${progresso.feito} de ${progresso.total}`} cor={cor === "roxo" ? "bg-roxo" : "bg-agua"} className="mt-2 h-1.5" />}</span></li>); })}</ol>
    </>
  );
}
