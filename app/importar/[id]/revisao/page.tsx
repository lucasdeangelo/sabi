import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Enviar, Fichas, Formulario, Interruptor } from "@/components/cliente";
import { Aviso, Cabecalho, Numeros, Tela } from "@/components/ui";
import { concluirImportacao } from "@/lib/acoes/trilhas";
import { requireAluno } from "@/lib/auth/session";
import { carregarGeracao } from "@/lib/dados/geracao";
import { plural } from "@/lib/dados/revisoes";
import { CATEGORIAS } from "@/lib/dados/temas";
import { contar } from "@/lib/domain/importador";
import { dominioDe } from "@/lib/domain/urls";
import { ehLivre, type PedidoImportado } from "@/lib/server/geracao";
import { iaLigada } from "@/lib/server/ia";

export const metadata: Metadata = { title: "Revisar importação" };

export default async function Revisar({ params }: PageProps<"/importar/[id]/revisao">) {
  const { perfil } = await requireAluno();
  const g = await carregarGeracao((await params).id, "importada");
  if (g.status !== "pronta") redirect(`/importar/${g.id}`);
  const p = g.pedido as unknown as PedidoImportado;
  const c = contar(p.trilha), estados = Object.values(p.links);
  const quebrados = Object.entries(p.links).filter(([, e]) => e === "quebrado").map(([u]) => u), duvida = estados.filter((e) => e === "suspeito").length, ok = estados.filter((e) => e === "ok").length;
  const vazios = p.trilha.modulos.flatMap((m) => m.topicos).filter((t) => !t.links.length).length;
  const semLink = p.trilha.modulos.flatMap((m) => m.topicos).reduce((n, t) => n + t.semLink.length, 0);
  const livres = Object.keys(p.links).filter(ehLivre).length;
  return (
    <Tela>
      <Cabecalho voltar="/importar" titulo="Revisar importação" sobre={p.origem === "arquivo" ? "Arquivo enviado" : "Texto colado"} />
      <h1 className="titulo mt-3 mb-4 text-[26px] leading-tight break-words">{p.nome}</h1>
      <Numeros itens={[{ valor: c.modulos, rotulo: "módulos" }, { valor: c.topicos, rotulo: "tópicos" }, { valor: c.questoes, rotulo: "questões" }, ...(estados.length ? [{ valor: `${ok}/${estados.length}`, rotulo: "links ok", cor: "text-verde" }] : [])]} />
      <Formulario acao={concluirImportacao.bind(null, g.id)} className="mt-5 flex flex-1 flex-col gap-3">
        <h2 className="font-titulo text-lg font-bold">Para que é esta trilha?</h2>
        <Fichas nome="publico" rotulo="Para que é esta trilha" inicial={[perfil.objetivo ?? "livre"]} opcoes={CATEGORIAS.map((x) => ({ valor: x.slug, titulo: x.nome }))} />
        {(quebrados.length > 0 || c.questoes > 0 || vazios > 0) && <><h2 className="mt-3 font-titulo text-lg font-bold">Precisa da sua atenção</h2><div className="cartao divide-y divide-linha px-3.5">
          {quebrados.length > 0 && <Interruptor nome="trocar" icone="linkQuebrado" tom="erro" titulo={quebrados.length === 1 ? "1 link não abre" : `${quebrados.length} links não abrem`} desc="Tirar e procurar outros sobre o mesmo assunto" inicial />}
          {vazios > 0 && <Interruptor nome="buscar" icone="busca" tom="agua" titulo={plural(vazios, "tópico sem conteúdo", "tópicos sem conteúdo")} desc="Procurar aulas e leituras" inicial />}
          {c.questoes > 0 && (iaLigada() ? <Interruptor nome="completar" icone="interrogacao" tom="roxo" titulo={plural(c.questoes, "questão sem gabarito", "questões sem gabarito")} desc="O Sabi cria alternativas, gabarito e explicação" inicial /> : <p className="py-3 text-sm text-texto">{plural(c.questoes, "questão veio", "questões vieram")} sem gabarito. Sem a IA ligada, {c.questoes === 1 ? "ela fica" : "elas ficam"} de fora.</p>)}
        </div></>}
        {quebrados.length > 0 && <details className="text-sm text-texto"><summary className="py-1 font-semibold text-agua">Ver links que não abrem</summary><ul className="mt-1 flex flex-col gap-1 pl-4">{quebrados.map((u) => <li key={u} className="list-disc break-all">{u}</li>)}</ul></details>}
        {duvida > 0 && <Aviso tom="sol">{duvida === 1 ? "1 link pede login ou bloqueou a conferência" : `${duvida} links pedem login ou bloquearam a conferência`}. Ficam na trilha como link externo.</Aviso>}
        {semLink > 0 && <p className="text-sm text-texto">{plural(semLink, "item veio sem link e fica anotado", "itens vieram sem link e ficam anotados")} na descrição do tópico.</p>}
        <Aviso tom="verde">{livres > 0 ? `${plural(livres, "link é de fonte livre", "links são de fontes livres")}. ` : ""}Todos os materiais abrem no site original{estados.length > 0 && ok > 0 ? `, como ${dominioDe(Object.entries(p.links).find(([, e]) => e === "ok")![0])}` : ""}.</Aviso>
        <div className="mt-auto flex flex-col pt-3"><Enviar ocupado="Importando…">Importar trilha</Enviar></div>
      </Formulario>
    </Tela>
  );
}
