import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { Cheio, type NomeIcone } from "@/components/icone";
import { LinkBotao, Passos, Quadro, type Tom } from "@/components/ui";

const cartao = (icone: NomeIcone, tom: Tom, titulo: string, sub: string, pos: string) => (
  <div className={`cartao absolute flex w-[200px] items-center gap-3 p-3 ${pos}`}><Quadro icone={icone} tom={tom} /><span className="flex flex-col"><span className="font-titulo font-semibold">{titulo}</span><span className="text-[13px] text-suave">{sub}</span></span></div>
);

const PASSOS: { fundo: string; titulo: string; texto: string; arte: ReactNode }[] = [
  {
    fundo: "bg-agua-clara", titulo: "Conteúdo cuidadosamente organizado",
    texto: "Vídeos, leituras e questões na ordem certa, do básico ao que cai na prova, sempre com o link da fonte original.",
    arte: <>
      <span className="absolute -top-10 -right-9 size-36 rounded-full bg-[#c6eeee]" />
      {cartao("play", "coral", "Vídeo", "Função afim", "left-[34px] top-[46px] -rotate-4")}
      {cartao("arquivo", "roxo", "Resumo", "Função quadrática", "left-[96px] top-[128px] rotate-3")}
      {cartao("interrogacao", "sol", "Questões", "Pratique e ganhe XP", "left-[40px] top-[210px] -rotate-2")}
    </>,
  },
  {
    fundo: "bg-sol-claro", titulo: "Ganhe XP, medalhas e troféus",
    texto: "Estudar no Saber Fácil traz recompensas: dispute campeonatos, cumpra metas e troque suas moedas na loja.",
    arte: <>
      <svg viewBox="0 0 342 360" className="absolute inset-0 size-full">
        <circle cx="171" cy="140" r="98" fill="#FFE08A" /><path d="M60 250l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#FF6B4A" /><path d="M290 110l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" fill="#7C6CF2" /><circle cx="268" cy="290" r="6" fill="#0B7F84" />
        <g transform="translate(96 62)"><path d="M36 34H20a14 14 0 0 0 18 26 M114 34h16a14 14 0 0 1-18 26" fill="none" stroke="#E6A21A" strokeWidth="9" strokeLinecap="round" /><path d="M33 18h84v32a42 42 0 0 1-84 0z" fill="#FFC23D" /><path d="M75 34l5.5 11.2 12.3 1.8-8.9 8.7 2.1 12.3L75 62.2 64 68l2.1-12.3-8.9-8.7 12.3-1.8z" fill="#fff" /><rect x="66" y="90" width="18" height="20" fill="#E6A21A" /><rect x="44" y="108" width="62" height="22" rx="7" fill="#7C6CF2" /><rect x="56" y="115" width="38" height="8" rx="4" fill="#ECE9FF" /></g>
        <g transform="translate(36 70)"><path d="M10 0l8 20 8-20z M24 0l8 20-8 0z" fill="#FF6B4A" /><circle cx="21" cy="40" r="22" fill="#2CC3C8" stroke="#0B7F84" strokeWidth="3" /></g>
        <circle cx="282" cy="206" r="20" fill="#FF8A6E" stroke="#C2410C" strokeWidth="3" />
      </svg>
      <span className="absolute top-[34px] right-[22px] flex items-center gap-1.5 rounded-full border-[1.5px] border-[#f2dfa6] bg-white px-3 py-1.5 font-titulo text-[15px] font-semibold text-sol-texto"><Cheio nome="estrela" tam={16} className="text-sol" />+20 XP</span>
    </>,
  },
  {
    fundo: "bg-roxo-claro", titulo: "Suba nos rankings e fique no topo",
    texto: "Veja sua colocação na semana e nos campeonatos das suas matérias favoritas.",
    arte: <>
      <svg viewBox="0 0 342 360" className="absolute inset-0 size-full">
        <circle cx="171" cy="150" r="96" fill="#DCD6FF" /><path d="M70 90l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#FFC23D" /><path d="M280 70l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" fill="#FF6B4A" />
        <rect x="46" y="250" width="82" height="120" rx="10" fill="#2CC3C8" /><rect x="130" y="200" width="82" height="170" rx="10" fill="#7C6CF2" /><rect x="214" y="280" width="82" height="90" rx="10" fill="#FF8A6E" />
        <g fontWeight="700" textAnchor="middle" className="font-titulo"><text x="87" y="312" fontSize="36" fill="#0A4F52">2</text><text x="171" y="270" fontSize="40" fill="#fff">1</text><text x="255" y="332" fontSize="32" fill="#7A2410">3</text></g>
        <circle cx="87" cy="216" r="25" fill="#FFD873" stroke="#fff" strokeWidth="3" /><circle cx="255" cy="246" r="25" fill="#9BEBC4" stroke="#fff" strokeWidth="3" /><circle cx="171" cy="164" r="31" fill="#FFD873" stroke="#fff" strokeWidth="3" />
        <path d="M156 128l2-16 8 8 5-12 5 12 8-8 2 16z" fill="#FFC23D" />
      </svg>
      <span className="absolute top-[22px] left-5 rounded-full border-[1.5px] border-roxo-borda bg-white px-3 py-1.5 font-titulo text-[15px] font-semibold text-roxo">Arena Ouro IV</span>
    </>,
  },
];

export const generateStaticParams = () => [{ passo: "1" }, { passo: "2" }, { passo: "3" }];

export default async function Conhecer({ params }: { params: Promise<{ passo: string }> }) {
  const n = Number((await params).passo);
  const p = PASSOS[n - 1];
  if (!p) notFound();
  return (
    <main className="flex min-h-dvh flex-col px-6 pt-3 pb-8">
      <div className="flex min-h-11 items-center gap-4"><Passos atual={n} total={3} rotulo="Passo" /><Link href="/criar-conta" className="py-2 text-[15px] font-semibold text-agua">Pular</Link></div>
      <div aria-hidden className={`relative mt-3 h-[360px] overflow-hidden rounded-2xl ${p.fundo}`}>{p.arte}</div>
      <p className="mt-7 font-titulo text-[15px] font-semibold text-agua">Passo {n} de 3</p>
      <h1 className="titulo mt-1 text-[30px] leading-[1.12]">{p.titulo}</h1>
      <p className="mt-2.5 text-[17px] leading-[1.4] text-texto">{p.texto}</p>
      <div className="mt-auto pt-8"><LinkBotao className="w-full h-[54px] text-lg" href={n < 3 ? `/conhecer/${n + 1}` : "/criar-conta"}>{n < 3 ? "Continuar" : "Começar a estudar"}</LinkBotao></div>
    </main>
  );
}
