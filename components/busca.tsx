"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";

import { Icone } from "@/components/icone";

/** Busca sem recarregar a página: a lista atual continua na tela, com um sinal de que está procurando. */
export function Busca({ rota, q, extras = {}, rotulo, placeholder, botao = false, children }: { rota: string; q: string; extras?: Record<string, string>; rotulo: string; placeholder: string; botao?: boolean; children?: ReactNode }) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  return (
    <>
      <form role="search" action={rota} aria-busy={pendente} className={clsx("flex items-center gap-2.5 rounded-2xl border border-linha bg-white pl-4 focus-within:ring-2 focus-within:ring-agua", botao ? "mt-3.5 h-[54px] pr-2" : "mt-3 h-12 pr-4")}
        onSubmit={(e) => {
          e.preventDefault();
          const texto = String(new FormData(e.currentTarget).get("q") ?? "").trim();
          const p = new URLSearchParams({ ...(texto && { q: texto }), ...extras }).toString();
          iniciar(() => router.push(p ? `${rota}?${p}` : rota));
        }}>
        <Icone nome="busca" tam={botao ? undefined : 18} className={clsx("shrink-0 text-suave", pendente && "pontinho")} />
        <input key={q} name="q" type="search" defaultValue={q} maxLength={100} aria-label={rotulo} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-base outline-none" />
        {Object.entries(extras).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        {botao && <button type="submit" aria-label="Buscar" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-agua-clara text-agua"><Icone nome="avancar" tam={18} /></button>}
      </form>
      {pendente && <p role="status" className="mt-2 text-sm font-semibold text-suave">Procurando…</p>}
      <div className={clsx(pendente && "opacity-50")}>{children}</div>
    </>
  );
}
