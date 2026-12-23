import clsx from "clsx";
import Link from "next/link";

import { Avatar } from "@/components/avatar";
import { Topo } from "@/components/topo";

export function TopoRanqueadas({ aba }: { aba: "campeonatos" | "geral" }) {
  return (
    <>
      <Topo />
      <h1 className="titulo mt-1 text-[28px]">Ranqueadas</h1>
      <nav aria-label="Ranqueadas" className="mt-3 flex h-12 rounded-xl bg-trilho p-1">{([["campeonatos", "/ranqueadas", "Campeonatos"], ["geral", "/ranqueadas/geral", "Ranking geral"]] as const).map(([a, h, t]) => <Link key={a} href={h} aria-current={a === aba ? "page" : undefined} className={clsx("flex flex-1 items-center justify-center rounded-[9px] font-titulo text-[15px] font-semibold", a === aba ? "bg-white shadow-cartao" : "text-texto")}>{t}</Link>)}</nav>
    </>
  );
}

export type Posicao = { posicao: number; nome: string; icone: string; moldura: string; voce: boolean; valor: string };
export function Lista({ itens }: { itens: Posicao[] }) {
  return <ol className="cartao overflow-hidden">{itens.map((l) => <li key={l.posicao} className={clsx("flex min-h-14 items-center gap-3 border-b border-linha px-3.5 py-1 last:border-0", l.voce && "bg-agua-sel font-bold")}><span className="w-7 font-titulo font-bold text-suave">{l.posicao}</span><Avatar nome={l.nome} icone={l.icone} moldura={l.moldura} tam={34} /><span className="min-w-0 flex-1 truncate font-semibold">{l.voce ? "Você" : l.nome}</span><span className="shrink-0 text-sm font-semibold text-texto">{l.valor}</span></li>)}</ol>;
}
