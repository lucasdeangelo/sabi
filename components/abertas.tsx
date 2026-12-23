import Link from "next/link";

import { BotaoAcao, Removivel } from "@/components/cliente";
import { Icone } from "@/components/icone";
import { descartarGeracao } from "@/lib/acoes/trilhas";

const TEXTO: Record<string, string> = { trabalhando: "Em andamento", pronta: "Pronta para conferir", erro: "Parou no meio" };
export function Abertas({ itens, base }: { itens: { id: string; status: string; titulo: string }[]; base: string }) {
  if (!itens.length) return null;
  return <ul className="mt-2 flex flex-col gap-2">{itens.map((g) => <Removivel key={g.id} className="flex min-h-14 items-center gap-2 rounded-2xl bg-roxo-claro pl-4"><Link href={`${base}/${g.id}`} className="flex min-w-0 flex-1 flex-col py-2"><span className="truncate font-semibold">{g.titulo}</span><span className="text-[13px] text-roxo">{TEXTO[g.status]}</span></Link>{g.status !== "trabalhando" && <BotaoAcao some acao={descartarGeracao.bind(null, g.id)} variante="nenhuma" rotulo={`Descartar ${g.titulo}`} confirmar="Descartar esta trilha? Ela ainda não foi salva." className="flex size-12 items-center justify-center text-suave"><Icone nome="lixeira" tam={18} /></BotaoAcao>}</Removivel>)}</ul>;
}
