"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Linha no topo enquanto um link não abre. Quase sempre a tela (ou o contorno dela) já está pronta e isto nem
 * aparece; serve para quando o pré-carregamento ainda não chegou: internet lenta ou modo de desenvolvimento.
 */
export function Andamento() {
  const aqui = `${usePathname()}?${useSearchParams()}`;
  const [saindo, setSaindo] = useState<string>();
  useEffect(() => {
    const tocar = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
      const u = new URL(a.href);
      if (u.origin === location.origin && `${u.pathname}?${u.searchParams}` !== aqui) setSaindo(aqui);
    };
    document.addEventListener("click", tocar, true);
    return () => document.removeEventListener("click", tocar, true);
  }, [aqui]);
  useEffect(() => {
    if (!saindo) return;
    const t = setTimeout(() => setSaindo(undefined), 15_000);
    return () => clearTimeout(t);
  }, [saindo]);
  return saindo === aqui ? <div role="progressbar" aria-label="Abrindo" className="andamento fixed top-0 left-1/2 z-50 h-[3px] w-full max-w-[430px] origin-left bg-agua" /> : null;
}
