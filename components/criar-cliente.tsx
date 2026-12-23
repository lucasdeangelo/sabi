"use client";

import clsx from "clsx";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";

import { Copiar, Enviar, Escolha, Fichas, Formulario, Interruptor } from "@/components/cliente";
import { Icone } from "@/components/icone";
import { estiloBotao, Passos } from "@/components/ui";
import { criarTrilha, importarTrilha, pedirAjuste } from "@/lib/acoes/trilhas";
import { contar, lerTrilha, PROMPT_MODELO } from "@/lib/domain/importador";

const TIPOS = [
  { valor: "vestibular", titulo: "Vestibular e ENEM", icone: "lapis", tom: "sol" }, { valor: "concurso", titulo: "Concurso público", icone: "predio", tom: "roxo" },
  { valor: "faculdade", titulo: "Matéria da faculdade", icone: "formatura", tom: "agua" }, { valor: "livre", titulo: "Outro objetivo", icone: "sol", tom: "coral" },
] as const;
const EXEMPLO: Record<string, string> = {
  vestibular: "Ex.: vou fazer o ENEM em novembro e preciso melhorar em Biologia e Química. Em Física já vou bem.", concurso: "Ex.: concurso do INSS, técnico. Nunca estudei Direito e vou bem em Português.",
  faculdade: "Ex.: Cálculo I, engenharia. A prova cobra limites, derivadas e aplicações.", livre: "Ex.: quero aprender a cuidar do meu dinheiro, começando do zero.",
};

function Arquivo({ nome, aceita, rotulo, desc, aoEscolher }: { nome: string; aceita: string; rotulo: string; desc: string; aoEscolher?: (tem: boolean) => void }) {
  const [escolhido, setEscolhido] = useState("");
  const [erro, setErro] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="cartao flex min-h-16 items-center gap-3 border-dashed px-3.5 py-2">
      <label className="flex min-w-0 flex-1 items-center gap-3 has-focus-visible:ring-3 has-focus-visible:ring-roxo-vivo"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-cinza text-texto"><Icone nome="clipe" /></span><span className="flex min-w-0 flex-col"><span className="truncate text-[15px] font-semibold">{escolhido || rotulo}</span><span className="text-[13px] text-suave">{desc}</span>{erro && <span role="alert" className="text-[13px] font-semibold text-erro">{erro}</span>}</span>
        <input ref={ref} type="file" name={nome} accept={aceita} className="sr-only" onChange={(e) => { const a = e.target.files?.[0]; const grande = Boolean(a && a.size > 8 * 1024 * 1024); if (grande) e.target.value = ""; setErro(grande ? "O arquivo passa de 8 MB." : ""); setEscolhido(a && !grande ? a.name : ""); aoEscolher?.(Boolean(a) && !grande); }} /></label>
      {escolhido && <button type="button" aria-label="Tirar arquivo" className="flex size-11 items-center justify-center" onClick={() => { if (ref.current) ref.current.value = ""; setEscolhido(""); aoEscolher?.(false); }}><Icone nome="fechar" tam={16} /></button>}
    </div>
  );
}

export function FormCriar({ tipoInicial, amanha, restam }: { tipoInicial: string; amanha: string; restam: number }) {
  const [passo, setPasso] = useState(1);
  const [tipo, setTipo] = useState(tipoInicial);
  const [descricao, setDescricao] = useState("");
  const curto = descricao.trim().length < 10;
  return (
    <Formulario acao={criarTrilha} className="flex flex-1 flex-col gap-3">
      <div className="mt-1 flex"><Passos atual={passo} total={2} cor="roxo" /></div>
      <div className={clsx("flex flex-1 flex-col gap-3.5", passo !== 1 && "hidden")}>
        <div><h1 className="titulo mt-2 text-[26px] leading-tight">O que você precisa estudar?</h1><p className="mt-1.5 text-[15px] leading-snug text-texto">Conte do seu jeito. O Sabi é uma IA: ele planeja a ordem, busca conteúdos na internet e cria questões para você praticar.</p></div>
        <Escolha nome="tipo" rotulo="Tipo de objetivo" grade cor="roxo" inicial={tipo} onChange={setTipo} opcoes={[...TIPOS]} />
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Descreva sua necessidade<textarea name="descricao" className="campo min-h-32" maxLength={3000} placeholder={EXEMPLO[tipo]} value={descricao} onChange={(e) => setDescricao(e.target.value)} /></label>
        <Arquivo nome="anexo" aceita=".pdf,.docx,.txt,.md" rotulo="Anexar edital, ementa ou plano de ensino" desc="PDF, DOCX ou TXT · opcional" />
        <Link href="/importar" className="flex min-h-11 items-center justify-center text-center text-[15px] font-semibold text-roxo">Já tem uma trilha de outro chatbot? Importar</Link>
        <button type="button" disabled={curto} className={estiloBotao("roxo", "mt-auto h-[54px] text-[17px]")} onClick={() => { setPasso(2); window.scrollTo(0, 0); }}>Continuar</button>
        {curto && <p className="text-center text-[13px] text-suave">Escreva pelo menos uma frase para continuar.</p>}
      </div>
      <div className={clsx("flex flex-1 flex-col gap-3.5", passo !== 2 && "hidden")}>
        <div><h1 className="titulo mt-2 text-[26px]">Alguns detalhes</h1><p className="mt-1 text-[15px] text-texto">Isso define o ritmo e o nível da sua trilha.</p></div>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Quando é a prova? (opcional)<input type="date" name="prova" min={amanha} className="campo" /></label>
        <h2 className="text-sm font-semibold">Seu nível hoje</h2><Fichas nome="nivel" rotulo="Nível" cor="roxo" inicial={["iniciante"]} opcoes={[{ valor: "iniciante", titulo: "Iniciante" }, { valor: "intermediario", titulo: "Intermediário" }, { valor: "avancado", titulo: "Avançado" }]} />
        <h2 className="text-sm font-semibold">Tempo por dia</h2><Fichas nome="minutos" rotulo="Tempo por dia" cor="roxo" inicial={["60"]} opcoes={[["30", "30 min"], ["60", "1 h"], ["120", "2 h"], ["180", "3 h ou mais"]].map(([valor, titulo]) => ({ valor, titulo }))} />
        <h2 className="text-sm font-semibold">Como você prefere estudar?</h2><Fichas nome="formatos" rotulo="Formatos" cor="roxo" multipla inicial={["vídeos", "leituras", "questões"]} opcoes={[["vídeos", "Vídeos"], ["leituras", "Leituras"], ["questões", "Questões"]].map(([valor, titulo]) => ({ valor, titulo }))} />
        <div className="cartao px-4 py-1"><Interruptor nome="questoes" titulo="Questões criadas pelo Sabi" desc="Com explicação passo a passo" inicial cor="roxo" /></div>
        <div className="mt-auto flex flex-col gap-2 pt-3"><p className="text-center text-[13px] text-suave">{restam > 0 ? `Você ainda pode criar ${restam} ${restam === 1 ? "trilha" : "trilhas"} com o Sabi neste mês.` : "Você já usou suas trilhas com o Sabi deste mês."}</p><Enviar variante="roxo" ocupado="Enviando…" disabled={restam < 1}>Montar minha trilha</Enviar><button type="button" className={estiloBotao("texto")} onClick={() => setPasso(1)}>Voltar</button></div>
      </div>
    </Formulario>
  );
}

export function FormAjuste({ id }: { id: string }) {
  return (
    <Formulario acao={pedirAjuste.bind(null, id)} className="flex flex-col gap-2">
      <div className="flex gap-2"><input name="ajuste" aria-label="Pedir um ajuste ao Sabi" placeholder="Peça um ajuste: mais genética…" className="campo" required minLength={3} maxLength={500} /><Enviar variante="roxo" className="h-[52px] shrink-0 px-4" ocupado="…"><span className="sr-only">Enviar ajuste</span><Icone nome="enviar" /></Enviar></div>
    </Formulario>
  );
}

export function FormImportar({ pdf }: { pdf: boolean }) {
  const [origem, setOrigem] = useState("texto");
  const [texto, setTexto] = useState("");
  const [nome, setNome] = useState<string | null>(null);
  const [temArquivo, setTemArquivo] = useState(false);
  const lida = useMemo(() => (texto.trim() ? lerTrilha(texto) : null), [texto]);
  const c = lida && contar(lida);
  return (
    <Formulario acao={importarTrilha} className="mt-4 flex flex-1 flex-col gap-3.5">
      <Escolha nome="origem" rotulo="Como trazer a trilha" inicial={origem} onChange={setOrigem} opcoes={[{ valor: "texto", titulo: "Colar o texto", desc: "Copie a resposta do chatbot e cole aqui", icone: "colar", tom: "roxo" }, { valor: "arquivo", titulo: "Enviar um arquivo", desc: pdf ? "PDF, DOCX, Markdown, TXT ou JSON" : "DOCX, Markdown, TXT ou JSON", icone: "enviarArquivo", tom: "coral" }]} />
      {origem === "texto" ? <>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Texto da trilha<textarea name="texto" className="campo min-h-56 text-[15px]" maxLength={200000} placeholder={"## Módulo 1 · Funções\n- Revisão de funções | khanacademy.org/…\n- Questão: calcule f(2) para f(x) = 3x + 1"} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
        <p className="text-[13px] text-suave">Pode colar a resposta inteira, do jeito que veio. Só tem o link da conversa? Abra, copie a resposta e cole aqui.</p>
        {c && <p aria-live="polite" className="flex flex-wrap items-center gap-2 text-sm font-semibold">{c.topicos ? <>Encontrado:{[[c.modulos, "módulo", "módulos"], [c.topicos, "tópico", "tópicos"], [c.links, "link", "links"], [c.questoes, "questão", "questões"]].map(([n, u, v]) => <span key={v} className="rounded-full bg-verde-claro px-2.5 py-0.5 text-verde">{n} {n === 1 ? u : v}</span>)}</> : <span className="text-coral-texto">Ainda não achamos módulos. Use títulos com # antes do nome.</span>}</p>}
      </> : <Arquivo nome="arquivo" aceita={`${pdf ? ".pdf," : ""}.docx,.md,.markdown,.txt,.json`} rotulo="Escolher arquivo" desc="Até 8 MB" aoEscolher={setTemArquivo} />}
      <label className="flex flex-col gap-1.5 text-sm font-semibold">Nome da trilha<input name="nome" className="campo" maxLength={120} placeholder="Minha trilha" value={nome ?? lida?.titulo ?? ""} onChange={(e) => setNome(e.target.value)} /></label>
      <section className="rounded-2xl bg-roxo-claro p-4"><h2 className="font-titulo font-bold">Ainda vai pedir a trilha?</h2><p className="mt-1 text-sm leading-snug text-texto">Cole nosso prompt modelo no seu chatbot. Ele já devolve a trilha no formato que o app entende.</p><Copiar texto={PROMPT_MODELO} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-roxo-borda bg-white font-titulo font-semibold text-roxo">Copiar prompt modelo</Copiar></section>
      <div className="mt-auto flex flex-col pt-3"><Enviar ocupado="Lendo a trilha…" disabled={origem === "texto" ? !c?.topicos : !temArquivo}>Conferir e importar</Enviar></div>
    </Formulario>
  );
}
