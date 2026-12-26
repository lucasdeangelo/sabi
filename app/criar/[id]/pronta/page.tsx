import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Festa, LinkBotao, Numeros, Tela, Voltar } from "@/components/ui";
import { carregarGeracao } from "@/lib/dados/geracao";
import { carregarTrilha } from "@/lib/dados/trilha";
import { duracao } from "@/lib/domain/datas";

export const metadata: Metadata = { title: "Trilha pronta" };

export default async function Pronta({ params }: PageProps<"/criar/[id]/pronta">) {
  const g = await carregarGeracao((await params).id, "ia");
  if (!g.trilha_id || g.status !== "salva") redirect(`/criar/${g.id}`);
  const t = await carregarTrilha(g.trilha_id);
  return (
    <Tela rodape={<><LinkBotao href={`/trilhas/${t.trilha.id}`}>Começar o módulo 1</LinkBotao><LinkBotao href="/plano" variante="claro">Ver no plano de estudos</LinkBotao></>}>
      <div className="flex h-14 items-center"><Voltar href="/inicio" fechar /></div>
      <div className="mt-6 text-center"><Festa /><h1 className="titulo mt-6 text-[28px]">Sua trilha está pronta</h1><p className="mx-auto mt-2 max-w-[310px] leading-relaxed text-texto">{t.trilha.titulo} já está no seu Início e no seu plano de estudos.{t.trilha.publica && " As outras contas já podem entrar nela por Explorar."}</p></div>
      <div className="mt-6"><Numeros itens={[{ valor: t.modulos.length, rotulo: "módulos", cor: "text-agua" }, { valor: t.conteudos, rotulo: "conteúdos", cor: "text-coral-texto" }, { valor: t.questoes, rotulo: "questões", cor: "text-roxo" }]} /></div>
      {t.inscricao?.minutos_dia && <p className="mt-4 rounded-2xl bg-agua-clara px-4 py-3 text-center text-sm font-semibold text-agua">Ritmo combinado: {duracao(t.inscricao.minutos_dia)} por dia.</p>}
    </Tela>
  );
}
