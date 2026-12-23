import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Atualizar, BotaoAcao } from "@/components/cliente";
import { Etapas } from "@/components/etapas";
import { Aviso, Cabecalho, Selo, Tela } from "@/components/ui";
import { tentarDeNovo } from "@/lib/acoes/trilhas";
import { carregarGeracao } from "@/lib/dados/geracao";
import { plural } from "@/lib/dados/revisoes";
import { contar } from "@/lib/domain/importador";
import { dominioDe } from "@/lib/domain/urls";
import type { PedidoImportado } from "@/lib/server/geracao";

export const metadata: Metadata = { title: "Conferindo sua trilha" };

export default async function Conferindo({ params }: PageProps<"/importar/[id]">) {
  const g = await carregarGeracao((await params).id, "importada");
  if (g.status === "pronta") redirect(`/importar/${g.id}/revisao`);
  if (g.status === "salva") redirect(`/importar/${g.id}/pronta`);
  const p = g.pedido as unknown as PedidoImportado;
  const c = contar(p.trilha);
  return (
    <Tela rodape={g.status === "erro" && <BotaoAcao ocupado="Tentando…" acao={tentarDeNovo.bind(null, g.id)}>Tentar de novo</BotaoAcao>}>
      <Cabecalho voltar="/importar" fechar titulo="Importar trilha" />
      <Etapas cor="agua" titulo="Conferindo sua trilha" texto={`${p.nome} · costuma levar menos de 1 minuto.`} atual={Math.max(1, g.etapa)} progresso={{ feito: g.feito, total: g.total }} itens={[
        { titulo: "Lendo a estrutura", desc: `${plural(c.modulos, "módulo", "módulos")}, ${plural(c.topicos, "tópico", "tópicos")} e ${plural(c.questoes, "questão", "questões")}` }, { titulo: "Testando os links", desc: `Vê se cada um abre${g.total ? ` · ${g.feito} de ${g.total}` : ""}` }, { titulo: "Mostrando o que falta", desc: "Links que não abrem, gabaritos e tópicos vazios" }]} />
      {g.status === "erro" ? <div className="mt-4"><Aviso tom="erro">{g.erro ?? "Algo deu errado."}</Aviso></div> : <Atualizar ms={2000} />}
      <ul className="mt-4 flex flex-col gap-2">{Object.entries(p.links).slice(-4).map(([u, e]) => <li key={u} className="cartao flex items-center gap-3 px-3.5 py-2.5"><span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{dominioDe(u)}</span><Selo tom={e === "quebrado" ? "erro" : e === "suspeito" ? "sol" : "verde"}>{e === "quebrado" ? "Não abre" : e === "suspeito" ? "Não deu para confirmar" : "Abre"}</Selo></li>)}</ul>
    </Tela>
  );
}
