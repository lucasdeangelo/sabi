import { MarcarFeito } from "@/components/ciclo-cliente";
import { BotaoAcao, Folha } from "@/components/cliente";
import { Icone, type NomeIcone } from "@/components/icone";
import { Quadro, type Tom } from "@/components/ui";
import { avisarConteudo } from "@/lib/acoes/estudo";
import type { ConteudoDoTopico } from "@/lib/dados/trilha";
import { duracao } from "@/lib/domain/datas";
import { dominioDe } from "@/lib/domain/urls";

export const TIPOS: Record<ConteudoDoTopico["tipo"], { nome: string; varios: string; icone: NomeIcone; tom: Tom }> = {
  video: { nome: "Videoaula", varios: "Videoaulas", icone: "video", tom: "coral" }, artigo: { nome: "Artigo", varios: "Artigos", icone: "arquivo", tom: "roxo" },
  exercicio: { nome: "Exercícios", varios: "Exercícios", icone: "prancheta", tom: "sol" }, curso: { nome: "Curso", varios: "Cursos", icone: "formatura", tom: "agua" },
  livro: { nome: "Livro", varios: "Livros", icone: "livro", tom: "verde" }, paper: { nome: "Artigo científico", varios: "Artigos científicos", icone: "arquivo", tom: "roxo" },
  prova: { nome: "Prova", varios: "Provas", icone: "prancheta", tom: "sol" },
};

export function LinhaConteudo({ c, topico }: { c: ConteudoDoTopico; topico: string }) {
  const t = TIPOS[c.tipo];
  return (
    <li className="cartao flex items-center gap-2 py-3 pr-2 pl-3.5">
      <a href={c.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 flex-1 items-center gap-3">
        <Quadro icone={t.icone} tom={t.tom} tam={44} />
        <span className="flex min-w-0 flex-col"><span className="flex items-center gap-1 text-xs font-semibold text-suave">{t.nome}<Icone nome="externo" tam={11} /><span className="sr-only">(abre em outra aba)</span></span><span className="line-clamp-2 text-[15px] leading-snug font-semibold">{c.titulo}</span><span className="truncate text-xs text-suave">{[c.autor_nome ?? dominioDe(c.url), c.duracao_seg && duracao(Math.max(1, Math.round(c.duracao_seg / 60)))].filter(Boolean).join(" · ")}</span></span>
      </a>
      <Folha titulo="Algo errado?" rotulo={`Avisar sobre ${c.titulo}`} classe="flex size-9 shrink-0 items-center justify-center text-suave" gatilho={<Icone nome="opcoes" tam={18} peso={3} />}>
        <div className="mt-3 flex flex-col gap-2"><BotaoAcao variante="claro" feito="Obrigado pelo aviso" acao={avisarConteudo.bind(null, topico, c.id, "nao_ajudou")}>Não me ajudou</BotaoAcao><BotaoAcao variante="claro" feito="Obrigado pelo aviso" acao={avisarConteudo.bind(null, topico, c.id, "link_quebrado")}>O link não abre</BotaoAcao></div>
      </Folha>
      <MarcarFeito topico={topico} conteudo={c.id} feito={c.feito} titulo={c.titulo} />
    </li>
  );
}
