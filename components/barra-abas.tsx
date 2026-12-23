"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Icone, type NomeIcone } from "@/components/icone";

const ABAS: { nome: string; href: string; icone: NomeIcone; tambem: string[] }[] = [
  { nome: "Início", href: "/inicio", icone: "inicio", tambem: ["/trilhas", "/topicos", "/revisoes", "/plano"] },
  { nome: "Explorar", href: "/explorar", icone: "explorar", tambem: [] },
  { nome: "Ranqueadas", href: "/ranqueadas", icone: "trofeu", tambem: [] },
  { nome: "Notas", href: "/notas", icone: "notas", tambem: [] },
  { nome: "Perfil", href: "/perfil", icone: "perfil", tambem: ["/dominio", "/desempenho", "/ajustes"] },
];

export function BarraAbas() {
  const rota = usePathname();
  // A aba tocada acende na hora; quando a rota muda, volta a valer o endereço.
  const [indo, setIndo] = useState<{ de: string; para: string }>();
  return (
    <nav aria-label="Navegação principal" className="fixed bottom-0 left-1/2 z-10 flex w-full max-w-[430px] -translate-x-1/2 justify-around border-t-[1.5px] border-trilho bg-white px-1.5 pt-2 pb-[max(16px,env(safe-area-inset-bottom))]">
      {ABAS.map((a) => {
        const ativa = indo?.de === rota ? indo.para === a.href : [a.href, ...a.tambem].some((r) => rota === r || rota.startsWith(`${r}/`));
        return (
          <Link key={a.href} href={a.href} prefetch onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && rota !== a.href) setIndo({ de: rota, para: a.href }); }} aria-current={ativa ? "page" : undefined} className={clsx("flex w-[72px] flex-col items-center gap-[3px]", ativa ? "text-agua" : "text-suave")}>
            <span className={clsx("flex h-8 w-14 items-center justify-center rounded-2xl", ativa && "bg-agua-clara")}><Icone nome={a.icone} tam={24} /></span>
            <span className="text-[11px] font-semibold">{a.nome}</span>
          </Link>
        );
      })}
    </nav>
  );
}
