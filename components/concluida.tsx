import type { ReactNode } from "react";

import { Cheio } from "@/components/icone";
import { Mascote } from "@/components/mascote";
import { Numeros } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { diaDeHoje } from "@/lib/dados/estudo";
import { plural } from "@/lib/dados/revisoes";

export async function Concluida({ titulo, sobre, numeros, children }: { titulo: string; sobre: string; numeros: { valor: ReactNode; rotulo: string; cor?: string }[]; children: ReactNode }) {
  const [{ perfil }, dia] = await Promise.all([requireAluno(), diaDeHoje()]);
  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden px-5 pb-8">
      <svg aria-hidden width="390" height="320" viewBox="0 0 390 320" className="absolute top-0 left-1/2 -translate-x-1/2"><circle cx="195" cy="180" r="120" fill="#E4F5F5" /><path d="M80 90l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#FFC23D" /><path d="M310 120l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#7C6CF2" /><circle cx="300" cy="60" r="5" fill="#0B7F84" /><circle cx="96" cy="210" r="4" fill="#FF6B4A" /></svg>
      <div className="relative mt-24"><Mascote tam={150} piscando decorativo /></div>
      <h1 className="titulo relative mt-5 text-center text-[30px]">{titulo}</h1>
      <p className="mt-1.5 text-center text-[15px] text-texto">{sobre}</p>
      <div className="mt-6 w-full"><Numeros itens={numeros} /></div>
      <div className="mt-3 flex w-full items-center gap-3 rounded-[14px] bg-coral-claro px-4 py-3.5"><Cheio nome="chama" tam={30} className="text-coral" /><span className="flex flex-col"><span className="font-titulo font-bold">{perfil.ofensiva ? `${plural(perfil.ofensiva, "dia seguido", "dias seguidos")}` : "Comece sua sequência hoje"}</span><span className="text-[13px] text-[#8a2e0b]">{dia.meta_batida ? "Meta de hoje batida" : "Meta de hoje"}: {dia.xp} de {perfil.meta_xp} XP</span></span></div>
      <div className="mt-auto flex w-full flex-col gap-2.5 pt-8">{children}</div>
    </main>
  );
}
