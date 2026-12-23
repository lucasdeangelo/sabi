import type { Metadata } from "next";

import { BotaoAcao } from "@/components/cliente";
import { Leitor } from "@/components/leitor";
import { Mascote } from "@/components/mascote";
import { Texto } from "@/components/texto";
import { Cabecalho, LinkBotao, Tela, Vazio } from "@/components/ui";
import { concluirLeitura, gerarResumo } from "@/lib/acoes/estudo";
import { guardarResumo } from "@/lib/acoes/pessoal";
import { requireAluno } from "@/lib/auth/session";
import { carregarTopico } from "@/lib/dados/trilha";
import { iaLigada } from "@/lib/server/ia";

export const metadata: Metadata = { title: "Resumo" };

export default async function Ler({ params }: PageProps<"/topicos/[id]/ler">) {
  const { db } = await requireAluno();
  const t = await carregarTopico((await params).id);
  const { data: r } = await db.from("resumo_topico").select("texto").eq("topico_id", t.topico.id).maybeSingle();
  const id = t.topico.id;
  if (!r) return (
    <Tela rodape={iaLigada() && <BotaoAcao ocupado="O Sabi está escrevendo…" acao={gerarResumo.bind(null, id)} variante="roxo">Pedir resumo ao Sabi</BotaoAcao>}>
      <Cabecalho voltar={`/topicos/${id}`} titulo="Resumo" sobre={t.topico.titulo} />
      {iaLigada() ? <div className="flex flex-1 flex-col items-center justify-center text-center"><Mascote tam={140} decorativo /><h1 className="titulo mt-5 text-2xl">Ainda sem resumo</h1><p className="mt-2 max-w-[300px] leading-relaxed text-texto">O Sabi escreve um em alguns segundos. Use depois de estudar: ler o resumo não substitui lembrar sozinho.</p></div> : <Vazio titulo="Sem resumo por enquanto" texto="Este tópico ainda não tem resumo."><LinkBotao href={`/topicos/${id}`}>Ver conteúdos</LinkBotao></Vazio>}
    </Tela>
  );
  return (
    <Tela rodape={<BotaoAcao passagem="tela" acao={concluirLeitura.bind(null, id)}>Concluir leitura</BotaoAcao>}>
      <Cabecalho voltar={`/topicos/${id}`} titulo="Resumo" sobre={t.trilha.titulo} />
      <Leitor><article className="pb-4"><p className="text-[13px] font-semibold text-suave">Escrito pelo Sabi, uma IA · {Math.max(1, Math.round(r.texto.split(/\s+/).length / 180))} min de leitura</p><h1 className="titulo mt-1 mb-4 text-[26px] leading-tight">{t.topico.titulo}</h1><Texto>{r.texto}</Texto></article></Leitor>
      <div className="mb-3 grid grid-cols-2 gap-2.5"><BotaoAcao passagem="tela" acao={guardarResumo.bind(null, id)} variante="claro" className="h-12 text-[15px]">Salvar nas notas</BotaoAcao>{iaLigada() && <LinkBotao href={`/tutor?topico=${id}`} variante="roxoClaro" className="h-12 text-[15px]">Perguntar ao Sabi</LinkBotao>}</div>
    </Tela>
  );
}
