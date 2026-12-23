"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { responder } from "@/lib/acoes/questoes";
import { apagarCartao, editarCartao, revisarCartao } from "@/lib/acoes/revisoes";
import { envios, useEnvios } from "@/lib/cliente/envios";
import type { NotaRevisao } from "@/lib/domain/revisao";

// Ficam aqui, e não em cada tela, porque este arquivo está no layout: assim qualquer página consegue terminar a fila.
export const enviarResposta = (simulado: string, questao: string, letra: string) => envios.enviar(() => responder(simulado, questao, letra));
export const enviarNotaDoCartao = (id: string, n: NotaRevisao) => envios.enviar(() => revisarCartao(id, n));
export const enviarEdicaoDoCartao = (id: string, frente: string, verso: string) => envios.enviar(() => editarCartao(id, frente, verso));
export const enviarExclusaoDoCartao = (id: string) => envios.enviar(() => apagarCartao(id));

const caixa = "subir fixed top-3 left-1/2 z-50 flex w-[calc(100%-24px)] max-w-[406px] -translate-x-1/2 flex-col gap-2 rounded-2xl bg-tinta px-4 py-3 text-white shadow-lg";

/** Aviso de envio parado. Fica em todas as telas: a fila continua depois que o aluno muda de página. */
export function AvisoEnvios() {
  const { pendentes, falhou, perdidos } = useEnvios();
  useEffect(() => {
    const voltou = () => envios.retomar();
    window.addEventListener("online", voltou);
    return () => window.removeEventListener("online", voltou);
  }, []);
  useEffect(() => {
    if (!pendentes) return;
    const segurar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", segurar);
    return () => window.removeEventListener("beforeunload", segurar);
  }, [pendentes]);
  if (perdidos) return (
    <div role="alert" className={caixa}>
      <p className="text-sm leading-snug font-semibold">{perdidos === 1 ? "1 resposta chegou" : `${perdidos} respostas chegaram`} depois de a prova fechar e não {perdidos === 1 ? "contou" : "contaram"}.</p>
      <button type="button" className="h-10 rounded-xl bg-white font-titulo text-sm font-semibold text-tinta" onClick={() => envios.esquecerPerdidos()}>Entendi</button>
    </div>
  );
  if (!falhou || !pendentes) return null;
  return (
    <div role="alert" className={caixa}>
      <p className="text-sm leading-snug font-semibold">Sem conexão com o servidor. {pendentes === 1 ? "1 resposta ainda não foi salva" : `${pendentes} respostas ainda não foram salvas`}. Não feche esta aba.</p>
      <div className="flex gap-2">
        <button type="button" className="h-10 flex-1 rounded-xl bg-white font-titulo text-sm font-semibold text-tinta" onClick={() => envios.retomar()}>Tentar agora</button>
        <button type="button" className="h-10 rounded-xl px-3 text-sm font-semibold text-white/80" onClick={() => { if (window.confirm("Descartar? O que ainda não foi salvo se perde.")) envios.descartar(); }}>Descartar</button>
      </div>
    </div>
  );
}

const PARADO = 5 * 60_000;
/** Telas com algo em andamento: recarregar no meio trocaria a tela ou repetiria pedidos. Elas renovam ao sair. */
const EM_ANDAMENTO = /^\/(simulado\/[^/]+|revisoes\/(cartoes|topico\/[^/]+)|tutor)$/;

/** As telas aparecem do que já está guardado. Aqui elas buscam dados novos quando algo mudou ou o app ficou parado. */
export function Frescor() {
  const router = useRouter();
  const rota = usePathname();
  const { sujo, pendentes } = useEnvios();
  useEffect(() => { if (sujo && !pendentes && !EM_ANDAMENTO.test(rota)) { envios.limpar(); router.refresh(); } }, [sujo, pendentes, rota, router]);
  useEffect(() => {
    let saiu = 0;
    const ver = () => { if (document.hidden) saiu = Date.now(); else if (saiu && Date.now() - saiu > PARADO) router.refresh(); };
    document.addEventListener("visibilitychange", ver);
    return () => document.removeEventListener("visibilitychange", ver);
  }, [router]);
  return null;
}
