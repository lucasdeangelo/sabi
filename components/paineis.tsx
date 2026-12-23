"use client";

import clsx from "clsx";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";

/** Filtros que trocam na hora: as listas já vieram com a página. O endereço acompanha, para dar para recarregar. */
export function Paineis({ opcoes, rota, parametro, paineis, className }: { opcoes: readonly (readonly [string, string])[]; rota: string; parametro: string; paineis: Record<string, ReactNode>; className?: string }) {
  const noEndereco = useSearchParams().get(parametro);
  const [sel, setSel] = useState(() => (opcoes.some(([v]) => v === noEndereco) ? noEndereco! : opcoes[0][0]));
  return (
    <>
      <div role="group" aria-label="Filtros" className={clsx("deslizar -mx-5 gap-2 px-5", className)}>
        {opcoes.map(([v, nome], i) => (
          <button key={v} type="button" aria-pressed={sel === v} onClick={() => { setSel(v); window.history.replaceState(null, "", i ? `${rota}?${parametro}=${encodeURIComponent(v)}` : rota); }}
            className={clsx("flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-semibold", sel === v ? "border-agua bg-agua text-white" : "border-trilho bg-white")}>{nome}</button>
        ))}
      </div>
      {paineis[sel]}
    </>
  );
}
