"use client";

import { useEffect, useState, type ReactNode } from "react";

const TAM = ["text-base", "text-lg", "text-xl"];

/** Barra de progresso da leitura e tamanho do texto. */
export function Leitor({ children }: { children: ReactNode }) {
  const [n, setN] = useState(0);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const medir = () => { const alto = document.documentElement.scrollHeight - window.innerHeight; setPct(alto > 8 ? Math.min(100, Math.round((window.scrollY / alto) * 100)) : 100); };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    return () => window.removeEventListener("scroll", medir);
  }, [n]);
  return (
    <>
      <div className="sticky top-0 z-10 -mx-5 flex items-center gap-3 bg-fundo px-5 py-2"><div role="progressbar" aria-label="Progresso de leitura" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-1.5 flex-1 overflow-hidden rounded-full bg-trilho"><div className="h-full rounded-full bg-agua" style={{ width: `${pct}%` }} /></div><button type="button" aria-label={`Tamanho do texto: ${["normal", "grande", "maior"][n]}`} onClick={() => setN((n + 1) % 3)} className="flex size-11 items-center justify-center rounded-full border border-linha bg-white font-titulo font-bold">Aa</button></div>
      <div className={TAM[n]}>{children}</div>
    </>
  );
}
