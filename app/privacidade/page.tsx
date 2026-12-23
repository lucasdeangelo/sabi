import type { Metadata } from "next";

import { Cabecalho, Tela } from "@/components/ui";
import { getAluno } from "@/lib/auth/session";
import { LIMITES_IA } from "@/lib/domain/limites";

export const metadata: Metadata = { title: "Privacidade" };

const ITENS = [
  ["O que guardamos", "Nome, e-mail, data de nascimento e o que você faz no app: trilhas, respostas, revisões, notas, cartões, lembretes e conversas com o Sabi."],
  ["Por que a data de nascimento", "Para conferir a idade mínima de 13 anos. Ela não aparece para outros alunos."],
  ["Quem vê o quê", "Suas notas, respostas, cartões e conversas são só suas. No ranking e nos campeonatos aparecem apenas seu primeiro nome, seu ícone e sua pontuação. Quem entra em uma trilha sua por convite vê o conteúdo dela, não o seu progresso."],
  ["O Sabi é uma inteligência artificial", `Quando você usa o Sabi, o texto do pedido e o assunto que você estuda vão para o serviço de IA da Anthropic, sem seu nome nem seu e-mail. Ele pode errar: confira na fonte. São até ${LIMITES_IA.tutor} mensagens por dia. Não escreva endereço, telefone, escola ou senha na conversa.`],
  ["Links externos", "Vídeos e leituras abrem no site de origem, que tem as próprias regras de privacidade."],
  ["Sem anúncios e sem venda", "Não vendemos seus dados e não mostramos anúncios. Moedas vêm só do estudo, sem dinheiro e sem sorteio."],
  ["Como apagar", "Em Ajustes, “Apagar minha conta” remove seu perfil e tudo que é seu. No tutor, você pode apagar só as conversas."],
] as const;

export default async function Privacidade() {
  const logado = await getAluno();
  return <Tela><Cabecalho voltar={logado ? "/ajustes" : "/"} titulo="Privacidade" /><div className="mt-3 flex flex-col gap-3">{ITENS.map(([t, x]) => <section key={t} className="cartao px-4 py-3.5"><h2 className="font-titulo text-[17px] font-bold">{t}</h2><p className="mt-1 text-[15px] leading-relaxed text-texto">{x}</p></section>)}</div></Tela>;
}
