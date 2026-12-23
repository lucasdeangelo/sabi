import type { Metadata } from "next";

import { Chat } from "@/components/chat";
import { BotaoAcao, Folha } from "@/components/cliente";
import { Icone } from "@/components/icone";
import { Mascote } from "@/components/mascote";
import { LinkBotao, Tela, Vazio, Voltar } from "@/components/ui";
import { apagarConversas } from "@/lib/acoes/pessoal";
import { requireAluno } from "@/lib/auth/session";
import { contextoDoTutor, lerAlvo } from "@/lib/dados/tutor";
import { iaLigada } from "@/lib/server/ia";

export const metadata: Metadata = { title: "Tutor" };

export default async function Tutor({ searchParams }: PageProps<"/tutor">) {
  const { db, perfil } = await requireAluno();
  const alvo = lerAlvo(await searchParams);
  const c = await contextoDoTutor(alvo);
  let busca = db.from("tutor_mensagem").select("id, papel, texto").order("id", { ascending: false }).limit(30);
  busca = c.topico ? busca.eq("topico_id", c.topico) : busca.is("topico_id", null);
  const { data } = await busca;
  const voltar = alvo.nota ? `/notas/${alvo.nota}` : c.topico && !alvo.questao ? `/topicos/${c.topico}` : "/inicio";
  return (
    <Tela className="!pb-0">
      <header className="sticky top-0 z-10 -mx-5 flex items-center gap-3 border-b border-linha bg-fundo px-5 py-2"><Voltar href={voltar} /><Mascote tam={40} decorativo /><div className="min-w-0 flex-1"><h1 className="font-titulo text-lg leading-tight font-bold">Sabi</h1><p className="truncate text-[13px] text-suave">Tutor com IA · {c.assunto}</p></div>
        {data && data.length > 0 && <Folha titulo="Conversas" rotulo="Opções da conversa" classe="flex size-11 items-center justify-center" gatilho={<Icone nome="opcoes" peso={3.2} />}><div className="mt-3 flex flex-col gap-2"><BotaoAcao passagem="abas" acao={apagarConversas} variante="perigo" confirmar="Apagar todas as suas conversas com o Sabi?">Apagar todas as conversas</BotaoAcao></div></Folha>}</header>
      {!iaLigada() ? <Vazio titulo="O Sabi está sem IA agora" texto="Este servidor ainda não tem a chave da IA. As trilhas, revisões e questões funcionam normalmente."><LinkBotao href={voltar}>Voltar ao estudo</LinkBotao></Vazio>
        : c.bloqueado ? <Vazio titulo="Prova em andamento" texto="Durante a prova o Sabi não ajuda. Termine e volte para rever com ele."><LinkBotao href="/inicio">Voltar</LinkBotao></Vazio>
        : <Chat alvo={alvo} inicial={(data ?? []).reverse().map((m) => ({ papel: m.papel as "aluno" | "sabi", texto: m.texto }))}
            saudacao={`Oi, ${perfil.nome.split(" ")[0]}! Sou o Sabi, seu tutor. ${alvo.nota ? "Li a sua nota. Quer um quiz sobre ela?" : alvo.questao ? "Posso dar uma dica sobre esta questão, sem entregar a resposta." : c.topico ? `Posso explicar, resumir ou montar um quiz sobre ${c.assunto}.` : "O que você está estudando?"}`}
            sugestoes={alvo.questao ? ["Me dá uma dica", "Qual é o primeiro passo?", "O que preciso lembrar aqui?"] : alvo.nota ? ["Me faz um quiz com esta nota", "O que falta nesta nota?", "Resumir em 3 pontos"] : ["Me faz um quiz", "Resumir em 3 pontos", "Dar um exemplo"]} />}
    </Tela>
  );
}
