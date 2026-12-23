import clsx from "clsx";
import type { ReactNode } from "react";

import { Voltar } from "@/components/ui";

const NOMES = ["Ativar", "Estudar", "Lembrar", "Conferir", "Revisar"];

export function TelaCiclo({ etapa, topico, modulo, voltar, titulo, texto, children }: { etapa: number; topico: string; modulo: string; voltar: string; titulo: string; texto?: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col gap-3.5 px-5 pt-3 pb-7">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-3.5"><Voltar href={voltar} fechar /><div className="min-w-0"><p className="truncate font-titulo text-lg font-bold">{topico}</p><p className="truncate text-xs text-suave">{modulo}</p></div></div>
        <ol aria-label={`Etapa ${etapa} de 5: ${NOMES[etapa - 1]}`} className="grid grid-cols-5 gap-1">
          {NOMES.map((n, i) => <li key={n} aria-current={i + 1 === etapa ? "step" : undefined} className={clsx("flex flex-col gap-1 text-[11px]", i + 1 === etapa ? "font-bold text-agua" : i + 1 < etapa ? "font-semibold text-agua" : "font-semibold text-suave")}><span className={clsx("h-1.5 rounded-full", i + 1 < etapa ? "bg-agua" : i + 1 === etapa ? "bg-[#7ccfd2]" : "bg-trilho")} />{n}</li>)}
        </ol>
      </header>
      <div className="mt-1.5 flex flex-col gap-1.5"><h1 className="font-titulo text-[22px] leading-tight font-bold">{titulo}</h1>{texto && <p className="text-sm leading-[1.45] text-texto">{texto}</p>}</div>
      {children}
    </main>
  );
}
