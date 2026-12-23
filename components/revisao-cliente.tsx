"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { NovoCartao } from "@/components/ciclo-cliente";
import { Folha, tentar } from "@/components/cliente";
import { enviarEdicaoDoCartao, enviarExclusaoDoCartao, enviarNotaDoCartao } from "@/components/envios";
import { Passagem } from "@/components/esqueleto";
import { Barra, estiloBotao, Selo, Voltar } from "@/components/ui";
import { criarCartao } from "@/lib/acoes/estudo";
import { revisarTopico } from "@/lib/acoes/revisoes";
import { envios } from "@/lib/cliente/envios";
import { avaliarCartao, avaliarTopico, prazoEm, type Dominio, type NotaRevisao } from "@/lib/domain/revisao";

const CORES: Record<NotaRevisao, string> = { esqueci: "border-coral-borda bg-coral-claro text-coral-texto", esforco: "border-sol-borda bg-sol-claro text-sol-texto", lembrei: "border-agua-borda bg-agua-clara text-agua", facil: "border-verde-borda bg-verde-claro text-verde" };

function Notas({ nomes, dias, aoEscolher }: { nomes: Record<NotaRevisao, string>; dias: (n: NotaRevisao) => number; aoEscolher: (n: NotaRevisao) => void }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {(Object.keys(nomes) as NotaRevisao[]).map((n) => <button key={n} type="button" onClick={() => aoEscolher(n)} className={clsx("flex h-16 flex-col items-center justify-center gap-0.5 rounded-[14px] border", CORES[n])}><span className="font-titulo text-sm font-bold">{nomes[n]}</span><span className="text-[11px] text-texto">{prazoEm(dias(n))}</span></button>)}
    </div>
  );
}

export function RevisarTopico({ id, resumo, estado }: { id: string; resumo: string; estado: { degrau: number; seguidas: number; dominio: Dominio } }) {
  const [texto, setTexto] = useState("");
  const [comparar, setComparar] = useState(false);
  const [cartao, setCartao] = useState<"" | "novo" | "ok">("");
  const [rascunho, setRascunho] = useState({ frente: "", verso: "" });
  const [erro, setErro] = useState("");
  const [pendente, iniciar] = useTransition();
  // O cartão já conta como criado no toque; se o servidor recusar, o texto volta para tentar de novo.
  const criar = async (c: { frente: string; verso: string }) => {
    setErro(""); setCartao("ok"); setRascunho({ frente: "", verso: "" });
    const r = await tentar(() => criarCartao(id, c.frente, c.verso));
    if (r?.erro) { setErro(r.erro); setRascunho(c); setCartao("novo"); }
  };
  return (
    <div className="mt-3 flex flex-col gap-4">
      {pendente && <Passagem tipo="questao" />}
      <label className="flex flex-col gap-1.5 font-titulo text-[15px] font-bold">1. Sem olhar, escreva os pontos principais<textarea className="campo min-h-32 font-sans" maxLength={20000} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
      {!comparar ? <button type="button" className={estiloBotao()} onClick={() => setComparar(true)}>{texto.trim() ? "Comparar" : "Não lembro, quero ver"}</button> : <>
        <section className="cartao flex flex-col gap-2 px-4 py-3.5"><h2 className="font-titulo text-[15px] font-bold">2. Compare com o que você escreveu no estudo</h2><p className="rounded-xl bg-fundo px-3 py-2.5 text-[13px] leading-normal whitespace-pre-wrap text-texto">{resumo}</p>
          {cartao === "novo" ? <NovoCartao inicial={rascunho.frente} versoInicial={rascunho.verso} aoCancelar={() => setCartao("")} aoCriar={(c) => void criar(c)} /> : <button type="button" className="self-start py-1.5 text-[13px] font-semibold text-agua" onClick={() => setCartao("novo")}>{cartao === "ok" ? "Cartão criado. + Criar outro" : "+ Virar lacuna em cartão"}</button>}
        </section>
        <section className="flex flex-col gap-2"><h2 className="font-titulo text-[15px] font-bold">3. Como foi lembrar?</h2>
          <Notas nomes={{ esqueci: "Esqueci", esforco: "Esforço", lembrei: "Lembrei", facil: "Fácil" }} dias={(n) => avaliarTopico(estado, n).dias} aoEscolher={(n) => iniciar(async () => { setErro(""); const r = await tentar(() => revisarTopico(id, n, texto)); if (r?.erro) setErro(r.erro); })} />
          <p className="text-xs leading-snug text-suave">Esqueci volta o tópico ao início da escada (1, 3, 7, 21 dias). Lembrei ou Fácil sobe um degrau.</p></section>
      </>}
      {erro && <p role="alert" className="text-sm font-semibold text-erro">{erro}</p>}
    </div>
  );
}

export type Cartao = { id: string; frente: string; verso: string; intervalo: number; topico: string | null; criado: string };

export function RevisarCartoes({ cartoes }: { cartoes: Cartao[] }) {
  const [lista, setLista] = useState(cartoes);
  const [i, setI] = useState(0);
  const [virado, setVirado] = useState(false);
  const router = useRouter();
  const c = lista[i];
  // O próximo cartão entra no toque e a nota vai por trás. No último, espera a fila para a tela seguinte já vir certa.
  const seguir = (nova = lista, k = i + 1) => { setI(k); setVirado(false); if (k >= nova.length) void envios.esperar().then(() => router.push("/revisoes?feito=1")); };
  if (!c) return <Passagem tipo="interna" />;
  return (
    <main className="flex min-h-dvh flex-col px-5 pt-3 pb-7">
      <header className="flex min-h-14 items-center gap-3.5"><Voltar href="/revisoes" fechar /><div className="flex flex-1 flex-col gap-1.5"><span className="flex items-baseline justify-between"><h1 className="font-titulo text-[17px] font-bold">Seus cartões</h1><span className="text-[13px] font-semibold text-suave">{i + 1} de {lista.length}</span></span><Barra pct={(i / lista.length) * 100} rotulo="Cartões revisados" cor="bg-agua" /></div></header>
      <section aria-label="Cartão" className="cartao mt-5 flex min-h-[380px] flex-col items-center p-5 text-center shadow-[0_8px_24px_rgb(16_42_46/0.08)]">
        <div className="flex w-full items-center justify-between gap-2">{c.topico ? <Selo className="min-w-0"><span className="truncate">{c.topico}</span></Selo> : <span />}<span className="shrink-0 text-xs text-suave">criado em {c.criado}</span></div>
        <p className="mt-10 text-xs font-bold tracking-wide text-suave uppercase">Frente</p><p className="mt-1.5 font-titulo text-[22px] leading-tight font-bold break-words">{c.frente}</p>
        {virado ? <div aria-live="polite" className="mt-6 w-full border-t-[1.5px] border-dashed border-[#d5e0df] pt-5"><p className="text-xs font-bold tracking-wide text-suave uppercase">Verso</p><p className="mt-1.5 font-titulo text-xl font-bold break-words text-agua">{c.verso}</p></div> : <p className="mt-auto text-sm text-suave">Diga a resposta antes de virar</p>}
      </section>
      <div className="mt-6">{virado ? <><p className="mb-3 text-center text-sm font-semibold text-texto">Como foi lembrar desta resposta?</p><Notas nomes={{ esqueci: "Errei", esforco: "Difícil", lembrei: "Bom", facil: "Fácil" }} dias={(n) => avaliarCartao(c.intervalo, n)} aoEscolher={(n) => { enviarNotaDoCartao(c.id, n); seguir(); }} /></> : <button type="button" className={estiloBotao("agua", "w-full h-[54px] text-[17px]")} onClick={() => setVirado(true)}>Virar cartão</button>}</div>
      <div className="mt-auto flex justify-center pt-4"><Folha key={c.id} titulo="Editar cartão" gatilho="Editar cartão" classe="h-11 text-sm font-semibold text-agua">
        <EditarCartao c={c} aoSalvar={(n) => { enviarEdicaoDoCartao(c.id, n.frente, n.verso); setLista(lista.map((x) => (x.id === c.id ? { ...x, ...n } : x))); }} aoApagar={() => { enviarExclusaoDoCartao(c.id); const nova = lista.filter((x) => x.id !== c.id); setLista(nova); seguir(nova, i); }} />
      </Folha></div>
    </main>
  );
}

function EditarCartao({ c, aoSalvar, aoApagar }: { c: Cartao; aoSalvar: (n: { frente: string; verso: string }) => void; aoApagar: () => void }) {
  const [frente, setFrente] = useState(c.frente);
  const [verso, setVerso] = useState(c.verso);
  const [salvo, setSalvo] = useState(false);
  const novo = { frente: frente.trim(), verso: verso.trim() };
  return (
    <div className="mt-3 flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm font-semibold">Frente<textarea className="campo" maxLength={500} value={frente} onChange={(e) => { setFrente(e.target.value); setSalvo(false); }} /></label>
      <label className="flex flex-col gap-1 text-sm font-semibold">Verso<textarea className="campo" maxLength={1000} value={verso} onChange={(e) => { setVerso(e.target.value); setSalvo(false); }} /></label>
      {salvo && <p role="status" className="text-sm font-semibold text-texto">Cartão salvo</p>}
      <button type="button" disabled={!novo.frente || !novo.verso} className={estiloBotao()} onClick={() => { aoSalvar(novo); setSalvo(true); }}>Salvar</button>
      <button type="button" className={estiloBotao("perigo")} onClick={() => { if (window.confirm("Apagar este cartão? Não dá para desfazer.")) aoApagar(); }}>Apagar cartão</button>
    </div>
  );
}
