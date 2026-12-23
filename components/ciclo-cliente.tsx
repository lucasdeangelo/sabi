"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, useTransition } from "react";

import { Enviar, Formulario, tentar } from "@/components/cliente";
import { Passagem } from "@/components/esqueleto";
import { Icone } from "@/components/icone";
import { Mascote } from "@/components/mascote";
import { estiloBotao } from "@/components/ui";
import { concluirTopico, marcarConteudo, salvarJaSei, salvarResumo } from "@/lib/acoes/estudo";

export function Dicas({ dicas }: { dicas: string[] }) {
  const [i, setI] = useState(0);
  if (!dicas.length) return null;
  return (
    <section aria-label="Dica do Sabi" className="flex items-center gap-2.5 rounded-2xl border border-roxo-borda bg-roxo-sel px-3 py-2.5">
      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-roxo-claro"><Mascote tam={36} decorativo /></span>
      <span className="min-w-0 flex-1" aria-live="polite"><span className="block text-xs font-bold text-roxo">Dica do Sabi · {i + 1} de {dicas.length}</span><span className="text-[13px] leading-snug">{dicas[i]}</span></span>
      {dicas.length > 1 && <button type="button" aria-label="Próxima dica" onClick={() => setI((i + 1) % dicas.length)} className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-roxo"><Icone nome="avancar" tam={16} /></button>}
    </section>
  );
}

/** Guarda o que foi digitado no aparelho até salvar: fechar a aba não perde o texto. */
function useRascunho(chave: string, inicial: string) {
  const [texto, setTexto] = useState(inicial);
  // O servidor não tem o rascunho: ele entra depois da montagem, para o HTML dos dois lados ser igual.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { try { const v = localStorage.getItem(chave); if (v && !inicial) setTexto(v); } catch { /* sem armazenamento */ } }, [chave, inicial]);
  return [texto, (v: string) => { setTexto(v); try { localStorage.setItem(chave, v); } catch { /* sem armazenamento */ } }] as const;
}

export function FormAtivar({ topico, inicial }: { topico: string; inicial: string }) {
  const [texto, setTexto] = useRascunho(`ativar:${topico}`, inicial);
  return (
    <Formulario passagem="ciclo" acao={salvarJaSei.bind(null, topico)} className="flex flex-1 flex-col gap-2.5">
      <label htmlFor="ja-sei" className="font-titulo text-[15px] font-bold">O que você já sabe sobre isso?</label>
      <textarea id="ja-sei" name="jaSei" className="campo min-h-[118px]" maxLength={8000} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva do seu jeito, mesmo sem certeza" />
      <div className="mt-auto flex flex-col gap-1 pt-4"><Enviar>Abrir o material</Enviar><button type="submit" name="pular" value="1" className="h-11 text-sm font-semibold text-agua">Ainda não sei nada, seguir</button></div>
    </Formulario>
  );
}

const IDEIAS = [["Defina", "Em uma frase, isso é: "], ["Dê um exemplo", "Um exemplo: "], ["Onde costuma cair", "Costuma cair em: "]] as const;

export function FormLembrar({ topico, inicial }: { topico: string; inicial: string }) {
  const [texto, setTexto] = useRascunho(`lembrar:${topico}`, inicial);
  const ref = useRef<HTMLTextAreaElement>(null);
  const palavras = texto.trim() ? texto.trim().split(/\s+/).length : 0;
  return (
    <Formulario passagem="ciclo" valida={(f) => String(f.get("resumo") ?? "").trim().length < 20 ? "Escreva pelo menos uma ou duas frases. Vale escrever o que ficou confuso." : undefined} acao={salvarResumo.bind(null, topico)} className="flex flex-1 flex-col gap-3">
      <div className="flex flex-wrap gap-2">{IDEIAS.map(([nome, inicio]) => <button key={nome} type="button" className="h-10 rounded-full border border-agua-borda bg-white px-3.5 text-[13px] font-semibold text-agua" onClick={() => { setTexto(`${texto}${texto && !texto.endsWith("\n") ? "\n" : ""}${inicio}`); ref.current?.focus(); }}>{nome}</button>)}</div>
      <textarea ref={ref} name="resumo" aria-label="Seu texto de memória" className="campo min-h-[300px]" maxLength={20000} value={texto} onChange={(e) => setTexto(e.target.value)} />
      <div className="flex justify-between text-xs font-semibold text-suave"><span>{palavras} {palavras === 1 ? "palavra" : "palavras"}</span><span className="flex items-center gap-1"><Icone nome="cadeado" tam={13} />Material oculto</span></div>
      <div className="mt-auto flex flex-col pt-3"><Enviar>Comparar com o material</Enviar></div>
    </Formulario>
  );
}

export function MarcarFeito({ topico, conteudo, feito, titulo }: { topico: string; conteudo: string; feito: boolean; titulo: string }) {
  const [pendente, iniciar] = useTransition();
  const [erro, setErro] = useState(false);
  return (
    <button type="button" disabled={feito || pendente} aria-label={feito ? `${titulo}: concluído` : `Marcar ${titulo} como concluído`} title={erro ? "Não deu para salvar. Toque para tentar de novo." : undefined}
      className="flex size-11 shrink-0 items-center justify-center"
      onClick={() => iniciar(async () => { const r = await tentar(() => marcarConteudo(topico, conteudo)); setErro(Boolean(r?.erro)); })}>
      <span className={clsx("flex size-7 items-center justify-center rounded-full border-2 text-white", feito || pendente ? "border-agua bg-agua" : erro ? "border-erro" : "border-borda bg-white")}>{(feito || pendente) && <Icone nome="certo" tam={14} peso={3} />}</span>
    </button>
  );
}

type Nota = "lembrei" | "parcial" | "esqueci";
const NOTAS: { v: Nota; nome: string; cor: string }[] = [
  { v: "lembrei", nome: "Lembrei", cor: "border-verde-borda bg-verde-claro text-verde" }, { v: "parcial", nome: "Parcial", cor: "border-sol-borda bg-sol-claro text-sol-texto" }, { v: "esqueci", nome: "Esqueci", cor: "border-coral-borda bg-coral-claro text-coral-texto" },
];

export function NovoCartao({ inicial = "", versoInicial = "", aoCriar, aoCancelar }: { inicial?: string; versoInicial?: string; aoCriar: (c: { frente: string; verso: string }) => void; aoCancelar: () => void }) {
  const [frente, setFrente] = useState(inicial);
  const [verso, setVerso] = useState(versoInicial);
  return (
    <div className="cartao flex flex-col gap-2.5 p-3.5">
      <label className="flex flex-col gap-1 text-xs font-bold text-suave">Frente (a pergunta)<textarea className="campo min-h-16 font-medium" maxLength={500} value={frente} onChange={(e) => setFrente(e.target.value)} /></label>
      <label className="flex flex-col gap-1 text-xs font-bold text-suave">Verso (a resposta)<textarea className="campo min-h-16 font-medium" maxLength={1000} value={verso} onChange={(e) => setVerso(e.target.value)} /></label>
      <div className="flex gap-2"><button type="button" className={estiloBotao("claro", "h-11 flex-1 text-[15px]")} onClick={aoCancelar}>Cancelar</button><button type="button" disabled={!frente.trim() || !verso.trim()} className={estiloBotao("agua", "h-11 flex-1 text-[15px]")} onClick={() => aoCriar({ frente: frente.trim(), verso: verso.trim() })}>Criar cartão</button></div>
    </div>
  );
}

export function FormConferir({ topico, perguntas, resumo, amanha }: { topico: string; perguntas: string[]; resumo: string; amanha: string }) {
  const [itens, setItens] = useState<{ texto: string; nota?: Nota }[]>(perguntas.map((texto) => ({ texto })));
  const [lacuna, setLacuna] = useState("");
  const [cartoes, setCartoes] = useState<{ frente: string; verso: string }[]>([]);
  const [novo, setNovo] = useState<string | null>(null);
  const [confianca, setConfianca] = useState(0);
  const [erro, setErro] = useState("");
  const [pendente, iniciar] = useTransition();
  return (
    <div className="flex flex-1 flex-col gap-3.5">
      {pendente && <Passagem tipo="tela" />}
      <details className="cartao px-4 py-3"><summary className="font-titulo text-[15px] font-bold">O que você escreveu</summary><p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-texto">{resumo}</p></details>
      <section aria-label="Conferência" className="cartao flex flex-col px-3.5 py-1.5">
        {itens.map((q, i) => (
          <fieldset key={i} className="flex flex-col gap-1.5 border-b border-cinza py-2.5 last:border-0">
            <legend className="float-left text-sm leading-snug font-semibold">{q.texto}</legend>
            <span className="grid grid-cols-3 gap-1.5">{NOTAS.map((n) => <button key={n.v} type="button" aria-pressed={q.nota === n.v} onClick={() => setItens((a) => a.map((x, j) => (j === i ? { ...x, nota: n.v } : x)))} className={clsx("h-10 rounded-lg border-[1.5px] text-xs font-bold", q.nota === n.v ? n.cor : "border-linha bg-white text-suave")}>{n.nome}</button>)}</span>
            {(q.nota === "esqueci" || q.nota === "parcial") && <button type="button" onClick={() => setNovo(q.texto)} className="self-start py-1 text-[13px] font-semibold text-agua">+ Virar cartão</button>}
          </fieldset>
        ))}
        <div className="flex gap-2 py-2.5"><input className="campo min-h-11 text-sm" aria-label="Outra lacuna" placeholder="Achou outra lacuna? Escreva aqui" maxLength={300} value={lacuna} onChange={(e) => setLacuna(e.target.value)} /><button type="button" disabled={!lacuna.trim() || itens.length >= 30} className="shrink-0 px-2 text-sm font-semibold text-agua disabled:opacity-50" onClick={() => { setItens([...itens, { texto: lacuna.trim(), nota: "esqueci" }]); setLacuna(""); }}>Adicionar</button></div>
      </section>
      <section aria-label="Cartões das lacunas" className="flex flex-col gap-2">
        <div className="flex items-center justify-between"><h2 className="font-titulo text-[15px] font-bold">Cartões das lacunas ({cartoes.length})</h2>{novo === null && cartoes.length < 20 && <button type="button" className="h-10 px-2 text-[13px] font-semibold text-agua" onClick={() => setNovo("")}>+ Novo cartão</button>}</div>
        {novo !== null && <NovoCartao key={novo} inicial={novo} aoCancelar={() => setNovo(null)} aoCriar={(c) => { setCartoes([...cartoes, c]); setNovo(null); }} />}
        {cartoes.map((c, i) => <div key={i} className="cartao flex items-start gap-2 px-3.5 py-3"><div className="flex-1"><p className="text-sm font-semibold">{c.frente}</p><p className="mt-1 text-sm text-agua">{c.verso}</p></div><button type="button" aria-label="Apagar cartão" className="flex size-11 items-center justify-center text-suave" onClick={() => setCartoes(cartoes.filter((_, j) => j !== i))}><Icone nome="lixeira" tam={18} /></button></div>)}
      </section>
      <fieldset className="flex flex-col gap-2"><legend className="float-left font-titulo text-[15px] font-bold">Quão seguro você está neste tópico?</legend>
        <span className="grid grid-cols-4 gap-1.5">{["Nada", "Pouco", "Bastante", "Total"].map((n, i) => <button key={n} type="button" aria-pressed={confianca === i + 1} onClick={() => setConfianca(i + 1)} className={clsx("h-11 rounded-[10px] border-[1.5px] text-xs font-bold", confianca === i + 1 ? "border-[#7ccfd2] bg-agua-clara text-agua" : "border-linha bg-white text-texto")}>{n}</button>)}</span>
      </fieldset>
      <div className="mt-auto flex flex-col gap-2 pt-2">
        {erro && <p role="alert" className="text-center text-sm font-semibold text-erro">{erro}</p>}
        <p className="text-center text-[13px] font-semibold text-suave">Primeira revisão: {amanha}</p>
        <button type="button" disabled={pendente} aria-busy={pendente} className={estiloBotao("agua")} onClick={() => {
          if (itens.some((i) => !i.nota) || !confianca) { setErro("Marque como você se saiu em cada item e quão seguro está."); return; }
          setErro("");
          iniciar(async () => { const r = await tentar(() => concluirTopico(topico, { respostas: itens.map((i) => ({ texto: i.texto, nota: i.nota! })), cartoes, confianca })); if (r?.erro) setErro(r.erro); });
        }}>{pendente ? "Salvando…" : "Concluir tópico"}</button>
      </div>
    </div>
  );
}
