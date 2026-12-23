"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import { Icone } from "@/components/icone";
import { Texto } from "@/components/texto";
import { envios } from "@/lib/cliente/envios";

type Mensagem = { papel: "aluno" | "sabi"; texto: string };

export function Chat({ inicial, alvo, saudacao, sugestoes }: { inicial: Mensagem[]; alvo: { topico?: string; questao?: string; nota?: string }; saudacao: string; sugestoes: string[] }) {
  const [msgs, setMsgs] = useState(inicial);
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const fim = useRef<HTMLDivElement>(null);
  const corte = useRef<AbortController | null>(null);
  useEffect(() => { fim.current?.scrollIntoView({ block: "end" }); }, [msgs]);
  useEffect(() => () => corte.current?.abort(), []);

  async function enviar(t: string) {
    if (!t.trim() || ocupado) return;
    setErro(""); setOcupado(true); setTexto("");
    const base: Mensagem[] = [...msgs, { papel: "aluno", texto: t.trim() }];
    setMsgs(base);
    corte.current = new AbortController();
    try {
      const r = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texto: t.trim(), ...alvo }), signal: corte.current.signal });
      if (!r.ok || !r.body) {
        const j = await r.json().catch(() => null) as { erro?: string } | null;
        setErro(j?.erro ?? "Não deu para enviar. Tente de novo."); setMsgs(msgs); setTexto(t);
        return;
      }
      const leitor = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let tudo = "";
      for (;;) { const { done, value } = await leitor.read(); if (done) break; tudo += value; setMsgs([...base, { papel: "sabi", texto: tudo }]); }
    } catch { if (!corte.current?.signal.aborted) setErro("A conexão caiu. Tente de novo."); } finally { setOcupado(false); envios.sujar(); }
  }

  return (
    <>
      <div role="log" aria-label="Conversa com o Sabi" className="flex flex-1 flex-col gap-3 py-4">
        <p className="max-w-[85%] self-start rounded-2xl rounded-tl-md border border-linha bg-white px-4 py-3 leading-relaxed">{saudacao}</p>
        {msgs.map((m, i) => <div key={i} className={clsx("max-w-[88%] rounded-2xl px-4 py-3", m.papel === "aluno" ? "self-end rounded-br-md bg-agua text-white" : "self-start rounded-tl-md border border-linha bg-white")}><span className="sr-only">{m.papel === "aluno" ? "Você: " : "Sabi: "}</span>{m.papel === "aluno" ? <p className="leading-relaxed break-words whitespace-pre-wrap">{m.texto}</p> : <Texto>{m.texto}</Texto>}</div>)}
        {ocupado && msgs.at(-1)?.papel === "aluno" && <p role="status" className="self-start rounded-2xl border border-linha bg-white px-4 py-3 text-suave">Sabi está escrevendo…</p>}
        <div ref={fim} className="scroll-mb-44" />
      </div>
      <div className="sticky bottom-0 -mx-5 border-t border-linha bg-fundo px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))]">
        {erro && <p role="alert" className="mb-2 text-sm font-semibold text-erro">{erro}</p>}
        <div className="deslizar -mx-5 mb-2.5 gap-2 px-5">{sugestoes.map((s) => <button key={s} type="button" disabled={ocupado} onClick={() => enviar(s)} className="h-10 shrink-0 rounded-full border-[1.5px] border-roxo-borda bg-white px-3.5 text-sm font-semibold text-roxo disabled:opacity-50">{s}</button>)}</div>
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); void enviar(texto); }}>
          <textarea aria-label="Mensagem para o Sabi" placeholder="Pergunte sobre o que está estudando" className="campo field-sizing-content max-h-32 min-h-[52px] resize-none" rows={1} maxLength={2000} value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void enviar(texto); } }} />
          <button type="submit" aria-label="Enviar" disabled={!texto.trim() || ocupado} className="flex size-[52px] shrink-0 items-center justify-center rounded-2xl bg-roxo text-white shadow-botao-roxo disabled:opacity-50"><Icone nome="enviar" /></button>
        </form>
        <p className="mt-2 text-center text-xs text-suave">O Sabi é uma IA e pode errar. Não escreva dados pessoais.</p>
      </div>
    </>
  );
}
