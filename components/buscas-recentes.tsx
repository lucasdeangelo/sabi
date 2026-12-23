"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { Icone } from "@/components/icone";
import { Secao } from "@/components/ui";

const CHAVE = "buscas";
const ler = () => { try { return localStorage.getItem(CHAVE) ?? "[]"; } catch { return "[]"; } };
const assinar = (f: () => void) => { window.addEventListener("storage", f); return () => window.removeEventListener("storage", f); };

/** Fica só neste aparelho. */
export function BuscasRecentes() {
  const guardadas = useSyncExternalStore(assinar, ler, () => "[]");
  let lista: string[] = [];
  try { lista = (JSON.parse(guardadas) as unknown[]).filter((x): x is string => typeof x === "string"); } catch { /* valor antigo */ }
  if (!lista.length) return null;
  return <><Secao titulo="Buscas recentes" /><div className="mt-2.5 flex flex-wrap gap-2">{lista.map((b) => <Link key={b} href={`/explorar?q=${encodeURIComponent(b)}`} className="flex h-10 items-center gap-1.5 rounded-xl border border-linha bg-white px-3 text-sm"><Icone nome="relogio" tam={14} className="text-suave" />{b}</Link>)}</div></>;
}

export function GuardarBusca() {
  const q = useSearchParams().get("q")?.trim();
  useEffect(() => {
    if (!q) return;
    try { const antes = JSON.parse(ler()) as string[]; localStorage.setItem(CHAVE, JSON.stringify([q, ...antes.filter((x) => x !== q)].slice(0, 6))); } catch { /* sem armazenamento */ }
  }, [q]);
  return null;
}
