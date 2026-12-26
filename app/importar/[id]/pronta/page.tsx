import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Atualizar } from "@/components/cliente";
import { Festa, LinkBotao, Numeros, Tela, Vazio, Voltar } from "@/components/ui";
import { carregarGeracao } from "@/lib/dados/geracao";
import { carregarTrilha } from "@/lib/dados/trilha";

export const metadata: Metadata = { title: "Trilha importada" };

export default async function Importada({ params }: PageProps<"/importar/[id]/pronta">) {
  const g = await carregarGeracao((await params).id, "importada");
  if (g.status !== "salva") redirect(`/importar/${g.id}`);
  if (!g.trilha_id) return <Tela><Vazio titulo="Gravando sua trilha" texto="Falta pouco." /><Atualizar ms={1500} /></Tela>;
  const t = await carregarTrilha(g.trilha_id);
  return (
    <Tela rodape={<><LinkBotao href={`/trilhas/${t.trilha.id}`}>Começar o módulo 1</LinkBotao>{t.modulos[0] && <LinkBotao href={`/trilhas/${t.trilha.id}/modulo/${t.modulos[0].id}`} variante="claro">Editar a trilha</LinkBotao>}</>}>
      <div className="flex h-14 items-center"><Voltar href="/inicio" fechar /></div>
      <div className="mt-6 text-center"><Festa /><h1 className="titulo mt-6 text-[28px]">Trilha importada</h1><p className="mx-auto mt-2 max-w-[310px] leading-relaxed text-texto">{t.trilha.titulo} já está no seu Início, organizada no formato do Saber Fácil.</p></div>
      <div className="mt-6"><Numeros itens={[{ valor: t.modulos.length, rotulo: "módulos", cor: "text-agua" }, { valor: t.conteudos, rotulo: "conteúdos", cor: "text-coral-texto" }, { valor: t.questoes, rotulo: "questões", cor: "text-roxo" }]} /></div>
      <p className="mt-4 text-center text-sm leading-snug text-texto">{t.trilha.publica ? "As outras contas já podem entrar nela por Explorar." : "Só você vê esta trilha. Dá para compartilhar depois, pelo menu da trilha."} Buscas e gabaritos pedidos chegam nos próximos minutos.</p>
    </Tela>
  );
}
