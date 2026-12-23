"use client";

import { useEffect } from "react";

import { estiloBotao, LinkBotao, Tela, Vazio } from "@/components/ui";

export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <Tela className="justify-center"><Vazio titulo="Algo não funcionou" texto="Seu progresso está salvo. Tente de novo."><button type="button" className={estiloBotao()} onClick={reset}>Tentar de novo</button><LinkBotao href="/inicio" variante="texto">Ir para o início</LinkBotao></Vazio></Tela>;
}
