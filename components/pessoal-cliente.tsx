"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRef, useState } from "react";

import { Avatar, IconeLoja, MOLDURAS } from "@/components/avatar";
import { Enviar, Formulario, type AcaoForm } from "@/components/cliente";
import { Icone, Moeda, type NomeIcone } from "@/components/icone";
import { CORES_NOTA, type CorNota } from "@/lib/domain/notas";
import { salvarNota, salvarPerfil } from "@/lib/acoes/pessoal";

/** Marcação em volta da seleção (negrito, itálico) ou no começo da linha (listas). */
function aplicar(t: HTMLTextAreaElement, marca: string, linha: boolean) {
  const { selectionStart: a, selectionEnd: b, value: v } = t;
  t.focus();
  if (linha) { const i = v.lastIndexOf("\n", a - 1) + 1; t.setSelectionRange(i, i); document.execCommand("insertText", false, marca); return; }
  const sel = v.slice(a, b);
  document.execCommand("insertText", false, `${marca}${sel}${marca}`);
  if (!sel) t.setSelectionRange(a + marca.length, a + marca.length);
}

export function FormNota({ id = null, inicial, trilhas }: { id?: string | null; inicial: { titulo: string; texto: string; cor: CorNota; trilha: string }; trilhas: { id: string; titulo: string }[] }) {
  const [cor, setCor] = useState<CorNota>(inicial.cor);
  const area = useRef<HTMLTextAreaElement>(null);
  const botoes: { nome: string; marca: string; linha: boolean; icone?: NomeIcone; texto?: string }[] = [
    { nome: "Negrito", marca: "**", linha: false, texto: "B" }, { nome: "Itálico", marca: "*", linha: false, texto: "I" }, { nome: "Destaque", marca: "==", linha: false, icone: "lapis" },
    { nome: "Lista", marca: "- ", linha: true, icone: "ordenar" }, { nome: "Tarefa", marca: "- [ ] ", linha: true, icone: "certo" },
  ];
  return (
    <Formulario passagem="tela" valida={(f) => String(f.get("titulo") ?? "").trim() || String(f.get("texto") ?? "").trim() ? undefined : "Escreva alguma coisa antes de salvar."} acao={salvarNota.bind(null, id) as AcaoForm} className="mt-3 flex flex-1 flex-col gap-3.5">
      <div role="radiogroup" aria-label="Cor da nota" className="flex gap-3">{(Object.keys(CORES_NOTA) as CorNota[]).map((c) => <button key={c} type="button" role="radio" aria-checked={c === cor} aria-label={CORES_NOTA[c].nome} onClick={() => setCor(c)} className={clsx("size-11 rounded-full border-[1.5px]", CORES_NOTA[c].fundo, c === cor && "ring-2 ring-agua ring-offset-2 ring-offset-fundo")} />)}</div>
      <input type="hidden" name="cor" value={cor} />
      <div className={clsx("flex flex-1 flex-col gap-2 rounded-2xl border-[1.5px] p-4", CORES_NOTA[cor].fundo)}>
        <input name="titulo" aria-label="Título" placeholder="Título" maxLength={120} defaultValue={inicial.titulo} className="bg-transparent font-titulo text-2xl font-bold outline-none placeholder:text-suave" />
        <label className="flex items-center gap-1.5 self-start rounded-full bg-white px-3 text-[13px] font-semibold"><Icone nome="link" tam={14} /><span className="sr-only">Trilha da nota</span><select name="trilha" defaultValue={inicial.trilha} className="h-9 max-w-[230px] bg-transparent"><option value="">Sem trilha</option>{trilhas.map((t) => <option key={t.id} value={t.id}>{t.titulo}</option>)}</select></label>
        <textarea ref={area} name="texto" aria-label="Texto da nota" placeholder="Escreva aqui…" maxLength={20000} defaultValue={inicial.texto} className="min-h-[320px] flex-1 resize-none bg-transparent text-base leading-relaxed outline-none placeholder:text-suave" />
      </div>
      <div role="toolbar" aria-label="Formatação" className="flex gap-1.5">{botoes.map((b) => <button key={b.nome} type="button" aria-label={b.nome} title={b.nome} onClick={() => area.current && aplicar(area.current, b.marca, b.linha)} className={clsx("flex size-11 items-center justify-center rounded-xl border border-linha bg-white font-titulo text-lg", b.texto === "B" && "font-extrabold", b.texto === "I" && "italic")}>{b.icone ? <Icone nome={b.icone} tam={18} /> : b.texto}</button>)}</div>
      <Enviar ocupado="Salvando…">Salvar</Enviar>
    </Formulario>
  );
}

type Item = { slug: string; nome: string; preco: number | null };
export function FormPerfil({ nome, icone, moldura, icones, molduras }: { nome: string; icone: string; moldura: string; icones: Item[]; molduras: Item[] }) {
  const [n, setN] = useState(nome), [i, setI] = useState(icone), [m, setM] = useState(moldura);
  const lista = (nomeCampo: string, itens: Item[], sel: string, mudar: (v: string) => void, desenho: (x: Item) => React.ReactNode) => (
    <div role="radiogroup" aria-label={nomeCampo} className="mt-2.5 grid grid-cols-4 gap-2.5">{itens.map((x) => x.preco === null
      ? <button key={x.slug} type="button" role="radio" aria-checked={sel === x.slug} aria-label={x.nome} onClick={() => mudar(x.slug)} className={clsx("flex h-20 items-center justify-center rounded-2xl border bg-white", sel === x.slug ? "border-agua ring-1 ring-agua" : "border-linha")}>{desenho(x)}</button>
      : <Link key={x.slug} href={`/loja/${x.slug}`} aria-label={`${x.nome}, ${x.preco} moedas na loja`} className="relative flex h-20 items-center justify-center rounded-2xl border border-linha bg-cinza"><span className="opacity-50">{desenho(x)}</span><span className="absolute -bottom-1.5 flex items-center gap-1 rounded-full border border-linha bg-white px-2 text-xs font-bold text-sol-texto"><Moeda tam={12} />{x.preco}</span></Link>)}</div>
  );
  return (
    <Formulario passagem="abas" acao={salvarPerfil} className="mt-2 flex flex-1 flex-col gap-5">
      <div className="flex justify-center"><Avatar nome={n || "A"} icone={i} moldura={m} tam={96} /></div>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">Nome<input name="nome" className="campo" required maxLength={60} value={n} onChange={(e) => setN(e.target.value)} autoComplete="given-name" /></label>
      <input type="hidden" name="icone" value={i} /><input type="hidden" name="moldura" value={m} />
      <section><h2 className="font-titulo text-lg font-bold">Ícones</h2>{lista("Ícones", icones, i, setI, (x) => <IconeLoja slug={x.slug} nome={n} tam={52} />)}</section>
      <section><h2 className="font-titulo text-lg font-bold">Molduras</h2>{lista("Molduras", molduras, m, setM, (x) => <span className="size-11 rounded-full border-[6px]" style={{ borderColor: MOLDURAS[x.slug] }} />)}</section>
      <div className="mt-auto flex flex-col pt-3"><Enviar ocupado="Salvando…">Salvar</Enviar></div>
    </Formulario>
  );
}

export function AbasMedalhas({ itens }: { itens: { slug: string; nome: string; regra: string; tipo: string; cor: string; tem: boolean }[] }) {
  const [aba, setAba] = useState("medalha");
  const [sel, setSel] = useState<string>();
  const lista = itens.filter((x) => x.tipo === aba);
  const aberta = lista.find((x) => x.slug === sel);
  return (
    <>
      <div role="tablist" aria-label="Conquistas" className="mt-2.5 flex h-11 rounded-xl bg-trilho p-1">{[["medalha", "Medalhas"], ["insignia", "Insígnias"], ["trofeu", "Troféus"]].map(([v, t]) => <button key={v} type="button" role="tab" aria-selected={aba === v} onClick={() => { setAba(v); setSel(undefined); }} className={clsx("flex-1 rounded-[9px] font-titulo text-sm font-semibold", aba === v ? "bg-white shadow-cartao" : "text-texto")}>{t}</button>)}</div>
      <div role="tabpanel" className="mt-3.5"><ul className="grid grid-cols-5 gap-2">{lista.map((x) => <li key={x.slug} className="flex justify-center"><button type="button" aria-label={`${x.nome}: ${x.regra}. ${x.tem ? "Conquistada" : "Ainda não"}`} aria-expanded={sel === x.slug} onClick={() => setSel(x.slug)} className={clsx("flex size-14 items-center justify-center rounded-full border-4 border-black/10 text-white", sel === x.slug && "ring-2 ring-agua ring-offset-2")} style={{ background: x.tem ? x.cor : "#A9B8BA" }}><Icone nome={x.tem ? (x.tipo === "trofeu" ? "trofeu" : x.tipo === "insignia" ? "escudo" : "medalha") : "cadeado"} tam={22} /></button></li>)}</ul>
        <p aria-live="polite" className="mt-3 min-h-5 text-center text-sm text-texto">{aberta ? <><b className="text-tinta">{aberta.nome}</b> · {aberta.regra}{aberta.tem ? ". Conquistada!" : ""}</> : "Toque para ver como ganhar."}</p></div>
    </>
  );
}
