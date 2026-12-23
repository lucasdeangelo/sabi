import { Fragment, type ReactNode } from "react";

/** Negrito, destaque e itálico. Nada de HTML vindo do texto: tudo vira elemento React. */
function linha(t: string): ReactNode[] {
  return t.split(/(\*\*[^*]+\*\*|==[^=]+==|\*[^*\s][^*]*\*)/g).map((p, i) => {
    if (p.startsWith("**") && p.length > 4) return <strong key={i} className="font-bold">{p.slice(2, -2)}</strong>;
    if (p.startsWith("==") && p.length > 4) return <mark key={i} className="rounded-[3px] bg-[#ffe8a3] px-0.5 text-tinta">{p.slice(2, -2)}</mark>;
    if (p.startsWith("*") && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

/** Texto simples do Sabi e das notas: títulos ##, listas com hífen, tarefas [ ] e parágrafos. */
export function Texto({ children }: { children: string }) {
  const blocos: ReactNode[] = [];
  let lista: ReactNode[] = [];
  const fechar = () => { if (lista.length) { blocos.push(<ul key={`l${blocos.length}`} className="flex flex-col gap-1 pl-5 [&>li]:list-disc">{lista}</ul>); lista = []; } };
  children.split("\n").forEach((bruta, i) => {
    const l = bruta.trim();
    const tarefa = l.match(/^[-*] \[( |x)\] (.*)$/i);
    const item = l.match(/^(?:[-*•]|\d+[.)]) (.*)$/);
    if (tarefa) { lista.push(<li key={i} className="-ml-5 !list-none">{tarefa[1] === " " ? "☐" : "☑"} {linha(tarefa[2])}</li>); return; }
    if (item) { lista.push(<li key={i}>{linha(item[1])}</li>); return; }
    fechar();
    if (!l) return;
    if (/^#{1,4} /.test(l)) blocos.push(<h2 key={i} className="mt-2 font-titulo text-[1.12em] font-bold">{linha(l.replace(/^#+ /, ""))}</h2>);
    else blocos.push(<p key={i}>{linha(l)}</p>);
  });
  fechar();
  return <div className="flex flex-col gap-2.5 leading-[1.6] break-words">{blocos}</div>;
}
