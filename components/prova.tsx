"use client";

import clsx from "clsx";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";

import { SEM_CONEXAO, tentar } from "@/components/cliente";
import { enviarResposta } from "@/components/envios";
import { Cheio, Icone } from "@/components/icone";
import { Barra, estiloBotao, Selo, Voltar } from "@/components/ui";
import { finalizar, responder, type Retorno } from "@/lib/acoes/questoes";
import { envios } from "@/lib/cliente/envios";

export type QuestaoDaProva = { id: string; enunciado: string; alternativas: { letra: string; texto: string }[]; area: string; topico: string };
type Correcao = Extract<Retorno, { gabarito: string }>;

function Relogio({ prazo, aoFim }: { prazo: string; aoFim: () => void }) {
  const [resta, setResta] = useState<number | null>(null);
  const fim = useRef(aoFim);
  useEffect(() => { fim.current = aoFim; }, [aoFim]);
  useEffect(() => {
    let acabou = false;
    const medir = () => { const s = Math.max(0, Math.round((Date.parse(prazo) - Date.now()) / 1000)); setResta(s); if (!s && !acabou) { acabou = true; fim.current(); } };
    medir();
    const t = setInterval(medir, 1000);
    return () => clearInterval(t);
  }, [prazo]);
  return <span role="timer" className={clsx("flex h-8 shrink-0 items-center gap-1 rounded-full border border-linha bg-white px-2.5 text-[13px] font-semibold tabular-nums", resta !== null && resta < 60 && "text-erro")}><Icone nome="relogio" tam={14} />{resta === null ? "--:--" : `${Math.floor(resta / 60)}:${String(resta % 60).padStart(2, "0")}`}</span>;
}

export function Prova({ id, questoes, respondidas, prazo, noFim, sair, sabi }: { id: string; questoes: QuestaoDaProva[]; respondidas: string[]; prazo: string | null; noFim: boolean; sair: string; sabi: boolean }) {
  const [fila, setFila] = useState(() => questoes.filter((q) => !respondidas.includes(q.id)));
  const [feitas, setFeitas] = useState(respondidas.length);
  const [letra, setLetra] = useState("");
  const [volta, setVolta] = useState<Correcao | null>(null);
  const [erro, setErro] = useState("");
  const [pendente, iniciar] = useTransition();
  // A nota só fecha depois que todas as respostas da fila chegaram.
  const terminar = useCallback(() => iniciar(async () => {
    setErro("");
    const r = (await envios.esperar()) ? await tentar(() => finalizar(id)) : { erro: "Suas últimas respostas ainda não chegaram ao servidor. Confira a internet e toque de novo." };
    if (r?.erro) setErro(r.erro);
  }), [id]);
  const q = fila[0];

  const avancar = () => { setVolta(null); setLetra(""); setErro(""); setFila(fila.slice(1)); setFeitas(feitas + 1); if (fila.length === 1) terminar(); };
  const confirmar = () => {
    // Sem correção agora, não há o que esperar: a próxima questão entra e a resposta vai por trás.
    if (noFim) { enviarResposta(id, q.id, letra); avancar(); return; }
    // Com correção, o gabarito só existe no servidor: ele nunca vem antes da resposta.
    setErro("");
    iniciar(async () => {
      let r: Retorno;
      try { r = await responder(id, q.id, letra); } catch (e) { unstable_rethrow(e); r = { erro: SEM_CONEXAO }; }
      if ("erro" in r) setErro(r.erro);
      else if ("esgotado" in r) terminar();
      else if ("gabarito" in r) { envios.sujar(); setLetra(r.letra); setVolta(r); }
      else avancar();
    });
  };

  if (!q) return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="titulo text-2xl">{erro ? "Falta só fechar" : "Fechando sua prova…"}</h1>
      {erro && <p role="alert" className="text-erro">{erro}</p>}
      <button type="button" disabled={pendente} className={estiloBotao()} onClick={terminar}>{pendente ? "Um momento…" : "Ver resultado"}</button>
    </main>
  );
  const n = Math.min(questoes.length, feitas + 1);
  return (
    <main className="flex min-h-dvh flex-col px-5 pt-3 pb-8">
      <header className="flex h-14 items-center gap-3.5"><Voltar href={sair} fechar /><Barra pct={(feitas / questoes.length) * 100} rotulo={`Questão ${n} de ${questoes.length}`} cor="bg-agua" className="h-2.5" />{prazo && <Relogio prazo={prazo} aoFim={terminar} />}</header>
      <div className="mt-3 flex items-center justify-between gap-2"><Selo tom="roxo" className="min-w-0"><span className="truncate">{q.topico}</span></Selo><span className="shrink-0 text-[13px] text-suave">Questão {n} de {questoes.length}</span></div>
      <h1 className="cartao mt-3.5 p-4 text-[17px] leading-[1.5] font-medium whitespace-pre-wrap">{q.enunciado}</h1>
      <div role="radiogroup" aria-label="Alternativas" className="mt-3.5 flex flex-col gap-2">
        {q.alternativas.map((a) => {
          const sel = a.letra === letra, certa = volta?.gabarito === a.letra, errada = volta && sel && !certa;
          return (
            <button key={a.letra} type="button" role="radio" aria-checked={sel} disabled={Boolean(volta) || pendente} onClick={() => setLetra(a.letra)}
              className={clsx("flex min-h-[52px] items-center gap-3 rounded-[14px] border-2 px-3.5 py-2.5 text-left text-[15px] leading-snug", certa ? "border-verde bg-verde-claro" : errada ? "border-coral-texto bg-coral-claro" : sel ? clsx("border-agua bg-agua-sel", pendente && "esqueleto") : "border-linha bg-white")}>
              <span className={clsx("flex size-[30px] shrink-0 items-center justify-center rounded-full font-titulo text-sm font-bold", certa ? "bg-verde text-white" : errada ? "bg-coral-texto text-white" : sel ? "bg-agua text-white" : "bg-cinza text-texto")}>{a.letra}</span>{a.texto}
              {certa && <span className="sr-only">(correta)</span>}
            </button>
          );
        })}
      </div>
      {!volta && (
        <div className="mt-3 flex flex-wrap gap-2">
          {fila.length > 1 && <button type="button" disabled={pendente} className="flex h-10 items-center gap-1.5 rounded-[10px] border border-linha bg-white px-3 text-[13px] font-semibold" onClick={() => { setFila([...fila.slice(1), q]); setLetra(""); }}><Icone nome="recarregar" tam={14} />Deixar para depois</button>}
          {!noFim && sabi && <Link href={`/tutor?questao=${q.id}`} target="_blank" className="flex h-10 items-center gap-1.5 rounded-[10px] bg-roxo-claro px-3 text-[13px] font-semibold text-roxo"><Cheio nome="brilho" tam={14} />Pedir dica ao Sabi</Link>}
          {noFim && feitas > 0 && <button type="button" disabled={pendente} className="flex h-10 items-center rounded-[10px] px-3 text-[13px] font-semibold text-suave" onClick={() => { if (window.confirm(`Terminar agora? ${fila.length} ${fila.length === 1 ? "questão fica" : "questões ficam"} sem resposta.`)) terminar(); }}>Terminar agora</button>}
        </div>
      )}
      {erro && <p role="alert" className="mt-3 text-sm font-semibold text-erro">{erro}</p>}
      {volta ? (
        <section role="status" className={clsx("subir sticky bottom-0 -mx-5 mt-auto -mb-8 flex flex-col rounded-t-3xl border-t px-5 pt-5 pb-7", volta.correta ? "border-verde-borda bg-verde-claro text-[#1e4632]" : "border-coral-borda bg-coral-claro text-[#5e210b]")}>
          <div className="flex items-center gap-3"><span className={clsx("flex size-10 shrink-0 items-center justify-center rounded-full text-white", volta.correta ? "bg-verde" : "bg-coral-texto")}><Icone nome={volta.correta ? "certo" : "fechar"} peso={3} /></span><h2 className="flex-1 font-titulo text-xl font-bold">{volta.correta ? "Resposta correta!" : `A certa é a ${volta.gabarito}`}</h2>{volta.xp > 0 && <span className="flex h-[30px] items-center gap-1 rounded-full bg-white px-2.5 font-titulo text-sm font-bold text-sol-texto"><Cheio nome="estrela" tam={13} className="text-sol" />+{volta.xp} XP</span>}</div>
          {volta.explicacao && <p className="mt-3 text-[15px] leading-normal">{volta.explicacao}</p>}
          {volta.passos.length > 0 && <details className="mt-2 text-sm"><summary className="py-1 font-semibold underline">Ver passo a passo</summary><ol className="mt-1 flex list-decimal flex-col gap-1 pl-5">{volta.passos.map((p) => <li key={p}>{p}</li>)}</ol></details>}
          <button type="button" disabled={pendente} onClick={avancar} className={clsx("mt-4 h-[54px] rounded-xl font-titulo text-[17px] font-semibold text-white", volta.correta ? "bg-verde" : "bg-coral-texto")}>{fila.length === 1 ? "Ver resultado" : "Continuar"}</button>
        </section>
      ) : <div className="mt-auto flex flex-col pt-5"><button type="button" disabled={!letra || pendente} aria-busy={pendente} className={estiloBotao()} onClick={confirmar}>{pendente ? "Conferindo…" : "Confirmar resposta"}</button></div>}
    </main>
  );
}
