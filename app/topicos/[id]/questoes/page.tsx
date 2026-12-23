import type { Metadata } from "next";

import { BotaoAcao } from "@/components/cliente";
import { Mascote } from "@/components/mascote";
import { Cabecalho, Tela } from "@/components/ui";
import { praticarTopico } from "@/lib/acoes/questoes";
import { plural } from "@/lib/dados/revisoes";
import { carregarTopico } from "@/lib/dados/trilha";
import { iaLigada } from "@/lib/server/ia";
import { XP } from "@/lib/domain/progresso";

export const metadata: Metadata = { title: "Questões do tópico" };

export default async function QuestoesDoTopico({ params }: PageProps<"/topicos/[id]/questoes">) {
  const t = await carregarTopico((await params).id);
  const pode = t.questoes > 0 || iaLigada();
  return (
    <Tela rodape={pode && <BotaoAcao ocupado="Preparando…" acao={praticarTopico.bind(null, t.topico.id)}>{t.questoes ? "Começar" : "Criar questões com o Sabi"}</BotaoAcao>}>
      <Cabecalho voltar={`/topicos/${t.topico.id}`} titulo="Questões" sobre={t.topico.titulo} />
      <div className="flex flex-1 flex-col items-center justify-center text-center"><Mascote tam={140} decorativo /><h2 className="titulo mt-5 text-2xl">{t.questoes ? "Hora de praticar" : "Ainda sem questões"}</h2><p className="mt-2 max-w-[300px] leading-relaxed text-texto">{t.questoes ? `${plural(Math.min(10, t.questoes), "questão", "questões")} com correção e explicação na hora. Cada acerto novo vale ${XP.questao} XP.` : pode ? "O Sabi é uma IA e cria 5 questões para este tópico em alguns segundos. Se algo parecer errado, confira na fonte." : "Este tópico ainda não tem questões."}</p></div>
    </Tela>
  );
}
