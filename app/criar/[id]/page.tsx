import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Atualizar, BotaoAcao } from "@/components/cliente";
import { Etapas } from "@/components/etapas";
import { Aviso, Cabecalho, LinkBotao, Selo, Tela } from "@/components/ui";
import { tentarDeNovo } from "@/lib/acoes/trilhas";
import { carregarGeracao } from "@/lib/dados/geracao";
import { plural } from "@/lib/dados/revisoes";
import { carregarTrilha } from "@/lib/dados/trilha";
import { requireAluno } from "@/lib/auth/session";
import { dominioDe } from "@/lib/domain/urls";

export const metadata: Metadata = { title: "Montando sua trilha" };

export default async function Gerando({ params }: PageProps<"/criar/[id]">) {
  const g = await carregarGeracao((await params).id, "ia");
  if (g.status === "pronta") redirect(`/criar/${g.id}/previa`);
  if (g.status === "salva") redirect(g.trilha_id ? `/trilhas/${g.trilha_id}` : "/inicio");
  const { db } = await requireAluno();
  const t = g.trilha_id && g.etapa >= 2 ? await carregarTrilha(g.trilha_id) : null;
  const { data: achados } = t ? await db.from("conteudo_topico").select("conteudo!inner(id, titulo, url)").in("topico_id", t.topicos.map((x) => x.id)).limit(4) : { data: null };
  const resumo = (g.pedido as { resumo?: string }).resumo;
  return (
    <Tela rodape={g.status === "erro" ? <BotaoAcao ocupado="Tentando…" acao={tentarDeNovo.bind(null, g.id)} variante="roxo">Tentar de novo</BotaoAcao> : <LinkBotao href="/inicio" variante="roxoClaro">Me avise quando terminar</LinkBotao>}>
      <Cabecalho voltar="/criar" fechar titulo="Nova trilha" />
      <Etapas titulo="Montando sua trilha" texto="Leva alguns minutos. Pode sair daqui: o aviso aparece no seu Início." atual={g.etapa} progresso={{ feito: g.feito, total: g.total }} itens={[
        { titulo: "Entendendo seu objetivo", desc: resumo ?? "Lendo o seu pedido" }, { titulo: "Planejando a sequência", desc: t ? plural(t.modulos.length, "módulo, do básico ao objetivo", "módulos, do básico ao objetivo") : "Ordem dos módulos e tópicos" },
        { titulo: "Buscando conteúdos na internet", desc: "Cada um fica com o link da fonte original" }, { titulo: "Criando questões", desc: "Com explicação passo a passo" }]} />
      {g.status === "erro" ? <div className="mt-4"><Aviso tom="erro">{g.erro ?? "Algo deu errado."}</Aviso></div> : <Atualizar ms={3000} />}
      {achados && achados.length > 0 && <section className="mt-5"><div className="flex items-baseline justify-between"><h2 className="font-titulo text-lg font-bold">Encontrados agora</h2><span className="text-[13px] font-semibold text-roxo">{plural(t!.conteudos, "conteúdo", "conteúdos")}</span></div><ul className="mt-2.5 flex flex-col gap-2">{achados.map(({ conteudo: c }) => <li key={c.id} className="cartao flex items-center gap-3 px-3.5 py-2.5"><span className="flex min-w-0 flex-1 flex-col"><span className="truncate text-[15px] font-semibold">{c.titulo}</span><span className="text-[13px] text-suave">{dominioDe(c.url)}</span></span><Selo>Fonte original</Selo></li>)}</ul></section>}
    </Tela>
  );
}
