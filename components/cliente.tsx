"use client";

import clsx from "clsx";
import { unstable_rethrow, useRouter } from "next/navigation";
import { createContext, startTransition, useActionState, useContext, useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

import { Passagem, type TipoEsqueleto } from "@/components/esqueleto";
import { Icone, type NomeIcone } from "@/components/icone";
import { Aviso, estiloBotao, TONS, type Tom, type Variante } from "@/components/ui";

export type Resultado = { erro?: string; ok?: string } | undefined | void;
export type AcaoForm = (estado: Resultado, dados: FormData) => Promise<Resultado>;

export const SEM_CONEXAO = "Não deu para falar com o servidor. Confira a internet e tente de novo.";
/** Sem internet a ação nem chega ao servidor: vira mensagem na tela. O redirecionamento do Next segue seu caminho. */
export async function tentar(acao: () => Promise<Resultado>): Promise<Resultado> {
  try { return await acao(); } catch (e) { unstable_rethrow(e); return { erro: SEM_CONEXAO }; }
}

export function Enviar({ children, variante, className, ocupado = "Um momento…", name, value, disabled }: { children: ReactNode; variante?: Variante; className?: string; ocupado?: string; name?: string; value?: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return <button type="submit" name={name} value={value} disabled={pending || disabled} aria-busy={pending} className={estiloBotao(variante, className)}>{pending ? ocupado : children}</button>;
}

/**
 * Formulário ligado a uma ação do servidor, com mensagem de erro ou sucesso. O React limpa os campos depois de
 * toda ação; aqui eles só são limpos quando dá certo, para um erro não apagar o que o aluno escreveu.
 * `passagem`: a ação leva a outra tela, e o contorno dela aparece já no toque. `valida` roda antes, sem servidor.
 */
export function Formulario({ acao, children, className, passagem, valida }: { acao: AcaoForm; children: ReactNode; className?: string; passagem?: TipoEsqueleto; valida?: (f: FormData) => string | undefined }) {
  const [estado, enviar, pendente] = useActionState<Resultado, FormData>((antes, f) => {
    const erro = valida?.(f);
    return erro ? { erro } : tentar(() => acao(antes, f));
  }, undefined);
  const [indo, setIndo] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (estado?.ok) form.current?.reset(); }, [estado]);
  return (
    <form ref={form} action={enviar} className={className} onSubmit={(e) => {
      e.preventDefault();
      const dados = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
      setIndo(!valida?.(dados));
      startTransition(() => enviar(dados));
    }}>
      {passagem && indo && pendente && <Passagem tipo={passagem} />}
      {children}
      {estado?.erro && <Aviso tom="erro">{estado.erro}</Aviso>}
      {estado?.ok && <Aviso tom="verde">{estado.ok}</Aviso>}
    </form>
  );
}

const Remocao = createContext<((fora: boolean) => void) | null>(null);
/** Item de lista que some no toque de um `BotaoAcao some` dentro dele. Se o servidor recusar, volta com o motivo. */
export function Removivel({ children, className }: { children: ReactNode; className?: string }) {
  const [fora, setFora] = useState(false);
  return <Remocao value={setFora}><li hidden={fora} className={className}>{children}</li></Remocao>;
}

/**
 * Botão que chama uma ação direta. Quem atualiza a página é a própria ação (`mudou()`), na mesma resposta.
 * Reação no toque: `some` tira o item da lista, `otimista` e `classeOtimista` já mostram o resultado,
 * `passagem` mostra o contorno da próxima tela e `ocupado` troca o texto quando só o servidor sabe a resposta.
 */
export function BotaoAcao({ acao, children, variante, className, confirmar, rotulo, feito, ocupado, some, otimista, classeOtimista, passagem }: {
  acao: () => Promise<Resultado>; children: ReactNode; variante?: Variante | "nenhuma"; className?: string; confirmar?: string; rotulo?: string; feito?: string;
  ocupado?: string; some?: boolean; otimista?: ReactNode; classeOtimista?: string; passagem?: TipoEsqueleto;
}) {
  const [pendente, iniciar] = useTransition();
  const [estado, setEstado] = useState<Resultado>();
  const remover = useContext(Remocao);
  const classe = pendente && classeOtimista ? classeOtimista : className;
  return (
    <>
      {passagem && pendente && <Passagem tipo={passagem} />}
      <button type="button" aria-label={rotulo} disabled={pendente} aria-busy={pendente} className={variante === "nenhuma" ? classe : estiloBotao(variante, classe)}
        onClick={() => {
          if (confirmar && !window.confirm(confirmar)) return;
          setEstado(undefined);
          if (some) remover?.(true);
          iniciar(async () => {
            const r = await tentar(acao);
            startTransition(() => { setEstado(r); if (some && r?.erro) remover?.(false); });
          });
        }}>
        {pendente ? otimista ?? ocupado ?? children : estado?.ok && feito ? feito : children}
      </button>
      {estado?.erro && <p role="alert" className="text-sm font-semibold text-erro">{estado.erro}</p>}
    </>
  );
}

export function Senha({ name = "senha", autoComplete, placeholder, onChange }: { name?: string; autoComplete: "current-password" | "new-password"; placeholder: string; onChange?: (v: string) => void }) {
  const [visivel, setVisivel] = useState(false);
  return (
    <span className="relative block">
      <input className="campo pr-13" type={visivel ? "text" : "password"} name={name} autoComplete={autoComplete} placeholder={placeholder} required minLength={autoComplete === "new-password" ? 8 : undefined} maxLength={72} onChange={(e) => onChange?.(e.target.value)} />
      <button type="button" onClick={() => setVisivel(!visivel)} aria-label={visivel ? "Esconder senha" : "Mostrar senha"} className="absolute top-1 right-1.5 flex size-11 items-center justify-center text-suave"><Icone nome="olho" /></button>
    </span>
  );
}

export type Opcao = { valor: string; titulo: string; desc?: string; icone?: NomeIcone; tom?: Tom; extra?: ReactNode; selo?: string };

/** Lista de cartões com uma escolha só (radios de verdade: teclado e leitor de tela funcionam). */
export function Escolha({ nome, opcoes, inicial, rotulo, cor = "agua", grade = false, onChange }: { nome: string; opcoes: Opcao[]; inicial?: string; rotulo: string; cor?: "agua" | "roxo"; grade?: boolean; onChange?: (v: string) => void }) {
  const [valor, setValor] = useState(inicial ?? "");
  return (
    <fieldset className={grade ? "grid grid-cols-2 gap-2.5" : "flex flex-col gap-2.5"}>
      <legend className="sr-only">{rotulo}</legend>
      {opcoes.map((o) => {
        const sel = o.valor === valor;
        return (
          <label key={o.valor} className={clsx("flex items-center gap-3.5 rounded-2xl border bg-white px-3.5 py-3 has-focus-visible:ring-3 has-focus-visible:ring-roxo-vivo", grade ? "min-h-14" : "min-h-16",
            sel ? (cor === "roxo" ? "border-roxo bg-roxo-sel ring-1 ring-roxo" : "border-agua bg-agua-sel ring-1 ring-agua") : "border-linha")}>
            <input type="radio" name={nome} value={o.valor} checked={sel} required className="sr-only" onChange={() => { setValor(o.valor); onChange?.(o.valor); }} />
            {o.icone && <span className={clsx("flex shrink-0 items-center justify-center rounded-xl", TONS[o.tom ?? "agua"], grade ? "size-[34px]" : "size-11")}><Icone nome={o.icone} tam={grade ? 18 : 22} peso={2} /></span>}
            <span className="flex flex-1 flex-col">
              <span className={clsx("flex flex-wrap items-center gap-2", grade ? "text-sm leading-tight font-semibold" : "font-titulo text-base font-bold")}>{o.titulo}{o.selo && <span className="rounded-full bg-tinta px-2 py-0.5 font-sans text-[11px] font-semibold text-white">{o.selo}</span>}</span>
              {o.desc && <span className="text-[13px] text-suave">{o.desc}</span>}
            </span>
            {o.extra}
            {!grade && <span aria-hidden className={clsx("size-[22px] shrink-0 rounded-full", sel ? (cor === "roxo" ? "border-7 border-roxo" : "border-7 border-agua") : "border-2 border-borda")} />}
          </label>
        );
      })}
    </fieldset>
  );
}

export function Fichas({ nome, opcoes, inicial = [], multipla = false, rotulo, cor = "agua", onChange }: { nome: string; opcoes: { valor: string; titulo: string }[]; inicial?: string[]; multipla?: boolean; rotulo: string; cor?: "agua" | "roxo"; onChange?: (v: string[]) => void }) {
  const [valores, setValores] = useState(inicial);
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">{rotulo}</legend>
      {opcoes.map((o) => {
        const sel = valores.includes(o.valor);
        return (
          <label key={o.valor} className={clsx("flex h-10 items-center gap-1.5 rounded-[10px] border px-3.5 text-sm font-semibold has-focus-visible:ring-3 has-focus-visible:ring-roxo-vivo",
            sel ? (cor === "roxo" ? "border-roxo bg-roxo-sel text-roxo ring-1 ring-roxo" : "border-agua bg-agua-sel text-agua ring-1 ring-agua") : "border-linha bg-white")}>
            <input type={multipla ? "checkbox" : "radio"} name={nome} value={o.valor} checked={sel} className="sr-only" onChange={() => {
              const novos = multipla ? (sel ? valores.filter((v) => v !== o.valor) : [...valores, o.valor]) : [o.valor];
              setValores(novos); onChange?.(novos);
            }} />
            {multipla && sel && <Icone nome="certo" tam={14} peso={3} />}{o.titulo}
          </label>
        );
      })}
    </fieldset>
  );
}

export function Interruptor({ nome, titulo, desc, inicial, icone, tom = "coral", cor = "agua", salvar }: { nome: string; titulo: string; desc?: string; inicial: boolean; icone?: NomeIcone; tom?: Tom; cor?: "agua" | "roxo"; salvar?: (v: boolean) => Promise<Resultado> }) {
  const [ligado, setLigado] = useState(inicial);
  const [erro, setErro] = useState("");
  const [, iniciar] = useTransition();
  return (
    <label className="flex min-h-[54px] items-center gap-3 py-2 has-focus-visible:ring-3 has-focus-visible:ring-roxo-vivo">
      {icone && <span className={clsx("flex size-[38px] shrink-0 items-center justify-center rounded-[10px]", TONS[tom])}><Icone nome={icone} tam={18} /></span>}
      <span className="flex flex-1 flex-col"><span className="text-[15px] font-semibold">{titulo}</span>{desc && <span className="text-[13px] leading-snug text-suave">{desc}</span>}{erro && <span role="alert" className="text-[13px] font-semibold text-erro">{erro}</span>}</span>
      <input type="checkbox" role="switch" name={nome} checked={ligado} className="sr-only" onChange={(e) => {
        const v = e.target.checked;
        setLigado(v); setErro("");
        if (salvar) iniciar(async () => { const r = await tentar(() => salvar(v)); if (r?.erro) { setLigado(!v); setErro(r.erro); } });
      }} />
      <span aria-hidden className={clsx("flex h-[26px] w-11 shrink-0 rounded-full p-[3px] transition", ligado ? (cor === "roxo" ? "justify-end bg-roxo" : "justify-end bg-agua") : "bg-borda")}><span className="size-5 rounded-full bg-white shadow" /></span>
    </label>
  );
}

export function Copiar({ texto, children, className }: { texto: string; children: ReactNode; className?: string }) {
  const [estado, setEstado] = useState<"" | "ok" | "erro">("");
  return (
    <button type="button" className={className} onClick={async () => {
      try { await navigator.clipboard.writeText(texto); setEstado("ok"); } catch { setEstado("erro"); }
      setTimeout(() => setEstado(""), 2500);
    }}>
      <Icone nome={estado === "ok" ? "certo" : "copiar"} tam={16} /><span aria-live="polite">{estado === "ok" ? "Copiado" : estado === "erro" ? "Não deu para copiar" : children}</span>
    </button>
  );
}

/** Painel que sobe do rodapé (dialog nativo: prende o foco e fecha com Esc). */
export function Folha({ gatilho, titulo, children, classe, rotulo }: { gatilho: ReactNode; titulo: string; children: ReactNode; classe?: string; rotulo?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <button type="button" className={classe} aria-label={rotulo} onClick={() => ref.current?.showModal()}>{gatilho}</button>
      <dialog ref={ref} aria-labelledby={id} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
        className="subir mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-white p-0 text-tinta backdrop:bg-tinta/45">
        <div className="px-5 pt-2.5 pb-8">
          <span aria-hidden className="mx-auto block h-[5px] w-11 rounded-full bg-[#d5e0df]" />
          <div className="mt-3 flex items-center justify-between"><h2 id={id} className="font-titulo text-xl font-bold">{titulo}</h2><button type="button" aria-label="Fechar" onClick={() => ref.current?.close()} className="flex size-11 items-center justify-center"><Icone nome="fechar" tam={18} /></button></div>
          {children}
        </div>
      </dialog>
    </>
  );
}

/** Atualiza os dados da página enquanto algo roda no servidor. */
export function Atualizar({ ms = 2500 }: { ms?: number }) {
  const router = useRouter();
  useEffect(() => { const t = setInterval(() => { if (!document.hidden) router.refresh(); }, ms); return () => clearInterval(t); }, [router, ms]);
  return null;
}
