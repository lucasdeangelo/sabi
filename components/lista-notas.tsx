"use client";

import clsx from "clsx";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Icone } from "@/components/icone";
import { Vazio } from "@/components/ui";
import { corNota } from "@/lib/domain/notas";

export type NotaDaLista = { id: string; titulo: string; trecho: string; cor: string; fixada: boolean; trilha: { id: string; titulo: string } | null };

/** Filtros no aparelho: todas as notas já vieram, então trocar de filtro não espera o servidor. */
export function ListaNotas({ notas }: { notas: NotaDaLista[] }) {
  const p = useSearchParams();
  const [sel, setSel] = useState(() => (p.get("fixadas") === "1" ? "fixadas" : p.get("trilha") ?? ""));
  const temas = [...new Map(notas.flatMap((n) => (n.trilha ? [[n.trilha.id, n.trilha.titulo] as const] : [])))];
  const lista = notas.filter((n) => !sel || (sel === "fixadas" ? n.fixada : n.trilha?.id === sel));
  const escolher = (v: string) => {
    setSel(v);
    const q = new URLSearchParams({ ...(p.get("q") && { q: p.get("q")! }), ...(v === "fixadas" ? { fixadas: "1" } : v && { trilha: v }) }).toString();
    window.history.replaceState(null, "", q ? `/notas?${q}` : "/notas");
  };
  return (
    <>
      <div role="group" aria-label="Filtros" className="deslizar -mx-5 mt-3 gap-2 px-5">{[["", "Todas"], ["fixadas", "Fixadas"], ...temas].map(([v, nome]) => <button key={v} type="button" aria-pressed={sel === v} onClick={() => escolher(v)} className={clsx("flex h-10 max-w-[220px] shrink-0 items-center rounded-full border px-3.5 text-sm font-semibold", sel === v ? "border-agua bg-agua text-white" : "border-trilho bg-white")}><span className="truncate">{nome}</span></button>)}</div>
      {lista.length ? <div className="mt-4 grid grid-cols-2 gap-3">{[0, 1].map((c) => <ul key={c} className="flex min-w-0 flex-col gap-3">{lista.filter((_, i) => i % 2 === c).map((n) => <li key={n.id}><Link href={`/notas/${n.id}`} className={clsx("flex flex-col rounded-2xl border-[1.5px] p-3.5", corNota(n.cor).fundo)}><span className="flex items-start gap-1.5"><span className="min-w-0 flex-1 font-titulo font-bold break-words">{n.titulo}</span>{n.fixada && <Icone nome="fixar" tam={15} className="mt-1 shrink-0" />}</span><span className="mt-1 line-clamp-5 text-[13px] leading-snug break-words whitespace-pre-line text-texto">{n.trecho}</span>{n.trilha && <span className={clsx("mt-2.5 truncate text-xs font-semibold", corNota(n.cor).tag)}>{n.trilha.titulo}</span>}</Link></li>)}</ul>)}</div>
        : <Vazio titulo="Nenhuma nota aqui" texto="Tente outra busca ou outro filtro." />}
    </>
  );
}
