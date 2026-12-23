import clsx from "clsx";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { Cheio, Icone, type NomeIcone } from "@/components/icone";
import { Mascote } from "@/components/mascote";

const VARIANTES = {
  agua: "bg-agua text-white shadow-botao",
  roxo: "bg-roxo text-white shadow-botao-roxo",
  claro: "border border-linha bg-white text-agua shadow-cartao",
  roxoClaro: "border-[1.5px] border-roxo-borda bg-white text-roxo",
  texto: "text-agua",
  perigo: "border border-erro/30 bg-white text-erro",
} as const;
export type Variante = keyof typeof VARIANTES;

export const estiloBotao = (v: Variante = "agua", className?: string) =>
  clsx("inline-flex items-center justify-center gap-2 rounded-xl px-5 text-center font-titulo font-semibold transition active:translate-y-px disabled:opacity-55",
    /\bh-/.test(className ?? "") ? "" : v === "texto" ? "h-11 text-[15px]" : "h-[54px] text-[17px]", VARIANTES[v], className);

export function LinkBotao({ variante, className, ...p }: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link {...p} className={estiloBotao(variante, className as string)} />;
}

export function Voltar({ href, fechar = false }: { href: string; fechar?: boolean }) {
  return (
    <Link href={href} aria-label={fechar ? "Fechar" : "Voltar"} className="flex size-11 shrink-0 items-center justify-center rounded-full border border-linha bg-white">
      <Icone nome={fechar ? "fechar" : "voltar"} tam={18} peso={2.4} />
    </Link>
  );
}

export function Cabecalho({ titulo, sobre, voltar, fechar, children }: { titulo?: ReactNode; sobre?: ReactNode; voltar: string; fechar?: boolean; children?: ReactNode }) {
  return (
    <header className="flex min-h-14 items-center gap-3.5">
      <Voltar href={voltar} fechar={fechar} />
      <div className="min-w-0 flex-1">
        {sobre && <p className="truncate text-[13px] font-semibold text-suave">{sobre}</p>}
        {titulo && <h1 className="truncate font-titulo text-lg font-semibold">{titulo}</h1>}
      </div>
      {children}
    </header>
  );
}

/** Tela sem barra de abas. `rodape` fica preso embaixo. */
export function Tela({ children, rodape, className }: { children: ReactNode; rodape?: ReactNode; className?: string }) {
  return (
    <div className={clsx("flex min-h-dvh flex-col px-5 pt-3", !rodape && "pb-8", className)}>
      {children}
      {rodape && (
        <div className="sticky bottom-0 z-10 -mx-5 mt-auto flex flex-col gap-2 bg-linear-to-t from-fundo from-75% to-transparent px-5 pt-6 pb-[max(24px,env(safe-area-inset-bottom))]">{rodape}</div>
      )}
    </div>
  );
}

export function Passos({ atual, total, cor = "agua", rotulo = "Etapa" }: { atual: number; total: number; cor?: "agua" | "roxo"; rotulo?: string }) {
  return (
    <div className="flex flex-1 gap-1.5" role="progressbar" aria-label={`${rotulo} ${atual} de ${total}`} aria-valuenow={atual} aria-valuemin={1} aria-valuemax={total}>
      {Array.from({ length: total }, (_, i) => <span key={i} className={clsx("h-1.5 flex-1 rounded-full", i < atual ? (cor === "roxo" ? "bg-roxo" : "bg-agua") : "bg-trilho")} />)}
    </div>
  );
}

export function Barra({ pct, rotulo, cor = "bg-sol", fundo = "bg-trilho", className = "h-2" }: { pct: number; rotulo: string; cor?: string; fundo?: string; className?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div role="progressbar" aria-label={rotulo} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} className={clsx("w-full overflow-hidden rounded-full", fundo, className)}>
      <div className={clsx("h-full rounded-full transition-[width]", cor)} style={{ width: `${v}%` }} />
    </div>
  );
}

export const TONS = {
  agua: "bg-agua-clara text-agua", roxo: "bg-roxo-claro text-roxo", sol: "bg-sol-claro text-sol-texto", coral: "bg-coral-claro text-coral-texto",
  verde: "bg-verde-claro text-verde", cinza: "bg-cinza text-texto", erro: "bg-erro-claro text-erro",
} as const;
export type Tom = keyof typeof TONS;

export function Selo({ tom = "agua", children, className }: { tom?: Tom; children: ReactNode; className?: string }) {
  return <span className={clsx("inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", TONS[tom], className)}>{children}</span>;
}
export function Quadro({ icone, tom = "agua", tam = 40 }: { icone: NomeIcone; tom?: Tom; tam?: number }) {
  return <span className={clsx("flex shrink-0 items-center justify-center rounded-xl", TONS[tom])} style={{ width: tam, height: tam }}><Icone nome={icone} tam={Math.round(tam / 2)} peso={2} /></span>;
}

export function Secao({ titulo, acao, href, className }: { titulo: string; acao?: string; href?: string; className?: string }) {
  return (
    <div className={clsx("mt-6 flex items-baseline justify-between gap-3", className)}>
      <h2 className="font-titulo text-[19px] font-semibold">{titulo}</h2>
      {acao && href && <Link href={href} className="shrink-0 py-1 text-[15px] font-semibold text-agua">{acao}</Link>}
    </div>
  );
}

export function Vazio({ titulo, texto, children }: { titulo: string; texto: ReactNode; children?: ReactNode }) {
  return (
    <div className="cartao mt-4 flex flex-col items-center px-5 py-7 text-center">
      <Mascote tam={92} piscando decorativo />
      <h2 className="mt-3 font-titulo text-lg font-bold">{titulo}</h2>
      <p className="mt-1 text-[15px] leading-snug text-texto">{texto}</p>
      {children && <div className="mt-4 flex w-full flex-col gap-2">{children}</div>}
    </div>
  );
}

export function Aviso({ tom = "agua", children }: { tom?: "agua" | "erro" | "sol" | "verde" | "roxo"; children: ReactNode }) {
  const erro = tom === "erro";
  return <div role={erro ? "alert" : "status"} className={clsx("rounded-xl px-3.5 py-3 text-sm leading-snug", TONS[tom])}>{children}</div>;
}

export function Numeros({ itens }: { itens: { valor: ReactNode; rotulo: string; cor?: string }[] }) {
  return (
    <dl className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${itens.length}, minmax(0, 1fr))` }}>
      {itens.map((n) => (
        <div key={n.rotulo} className="cartao flex h-[84px] flex-col-reverse items-center justify-center gap-0.5">
          <dt className="text-xs font-semibold text-suave">{n.rotulo}</dt>
          <dd className={clsx("font-titulo text-[22px] font-bold", n.cor)}>{n.valor}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Mascote sobre o círculo com confetes: telas de "pronto". */
export function Festa({ tam = 180 }: { tam?: number }) {
  return (
    <div className="relative mx-auto flex items-center justify-center" style={{ width: tam, height: tam }}>
      <span className="absolute inset-0 rounded-full bg-roxo-claro" />
      <span className="absolute top-[12%] left-[3%] size-3.5 rotate-20 rounded bg-sol" /><span className="absolute top-[22%] right-[5%] size-2.5 rounded-full bg-agua" />
      <span className="absolute right-[12%] bottom-[10%] size-3 -rotate-15 rounded-[3px] bg-[#ff8a6b]" /><span className="absolute bottom-[17%] left-[13%] size-2 rounded-full bg-roxo" />
      <span className="relative"><Mascote tam={tam * 0.78} piscando /></span>
    </div>
  );
}

export function BotaoSabi({ href = "/tutor" }: { href?: string }) {
  return (
    <div className="pointer-events-none fixed bottom-[calc(96px+env(safe-area-inset-bottom))] left-1/2 z-20 flex w-full max-w-[430px] -translate-x-1/2 justify-end px-5">
      <Link href={href} aria-label="Pergunte ao Sabi, tutor com IA" className="pointer-events-auto flex size-14 items-center justify-center rounded-full bg-roxo text-white shadow-[0_6px_16px_rgb(91_75_214/0.35)]"><Cheio nome="brilho" tam={24} /></Link>
    </div>
  );
}
