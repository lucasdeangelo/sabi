import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BotaoAcao } from "@/components/cliente";
import { FormAjuste } from "@/components/criar-cliente";
import { Cheio, Icone } from "@/components/icone";
import { Cabecalho, Numeros, Selo, Tela } from "@/components/ui";
import { salvarTrilha } from "@/lib/acoes/trilhas";
import { carregarGeracao } from "@/lib/dados/geracao";
import { plural } from "@/lib/dados/revisoes";
import { carregarTrilha } from "@/lib/dados/trilha";

export const metadata: Metadata = { title: "Prévia da trilha" };

export default async function Previa({ params }: PageProps<"/criar/[id]/previa">) {
  const g = await carregarGeracao((await params).id, "ia");
  if (!g.trilha_id || g.status !== "pronta") redirect(`/criar/${g.id}`);
  const t = await carregarTrilha(g.trilha_id);
  return (
    <Tela rodape={<><FormAjuste id={g.id} /><BotaoAcao passagem="tela" acao={salvarTrilha.bind(null, g.id)} variante="roxo">Salvar trilha</BotaoAcao></>}>
      <Cabecalho voltar="/criar" sobre="Prévia da trilha" titulo={t.trilha.titulo} />
      <Selo tom="roxo" className="mt-3 self-start"><Cheio nome="brilho" tam={13} />Montada pelo Sabi, uma IA</Selo>
      {t.trilha.objetivo && <p className="mt-2 text-[15px] leading-snug text-texto">{t.trilha.objetivo}</p>}
      <div className="mt-4"><Numeros itens={[{ valor: t.modulos.length, rotulo: "módulos" }, { valor: t.conteudos, rotulo: "conteúdos" }, { valor: t.questoes, rotulo: "questões" }, ...(t.trilha.semanas ? [{ valor: t.trilha.semanas, rotulo: "semanas" }] : [])]} /></div>
      {t.trilha.raciocinio && <section className="mt-4 rounded-2xl bg-roxo-claro p-4"><h2 className="font-titulo font-bold">Linha de raciocínio</h2><p className="mt-1 text-[15px] leading-relaxed text-[#3b2e9e]">{t.trilha.raciocinio}</p></section>}
      <h2 className="mt-5 font-titulo text-lg font-bold">Módulos</h2>
      <ol className="mt-2.5 flex flex-col gap-2">{t.modulos.map((m) => <li key={m.id}><Link href={`/trilhas/${t.trilha.id}/modulo/${m.id}?de=${g.id}`} className="cartao flex min-h-16 items-center gap-3 px-3.5 py-2.5"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-agua-clara font-titulo font-bold text-agua">{m.ordem}</span><span className="flex min-w-0 flex-1 flex-col"><span className="leading-snug font-semibold">{m.titulo}</span><span className="text-[13px] text-suave">{[m.area, plural(m.topicos.length, "tópico", "tópicos"), plural(m.topicos.reduce((n, x) => n + x.conteudos, 0), "conteúdo", "conteúdos")].filter(Boolean).join(" · ")}</span></span><Icone nome="avancar" tam={16} className="text-suave" /></Link></li>)}</ol>
      <p className="mt-3 text-[13px] leading-snug text-suave">O que ainda não tem conteúdo ou questões vai sendo completado conforme você avança.</p>
    </Tela>
  );
}
