import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BotaoAcao } from "@/components/cliente";
import { Lista } from "@/components/ranqueadas";
import { Aviso, Cabecalho, LinkBotao, Selo, Tela } from "@/components/ui";
import { entrarNoCampeonato } from "@/lib/acoes/pessoal";
import { comecarCampeonato } from "@/lib/acoes/questoes";
import { requireAluno } from "@/lib/auth/session";
import { plural } from "@/lib/dados/revisoes";
import { exigirId } from "@/lib/dados/trilha";
import { diaCurto, hoje, horaLocal } from "@/lib/domain/datas";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Campeonato" };

export default async function Campeonato({ params }: PageProps<"/ranqueadas/[id]">) {
  const { db, aluno, perfil } = await requireAluno();
  const id = exigirId((await params).id);
  const [{ data: c }, { data: total }, { data: eu }, { data: prova }] = await Promise.all([
    db.from("campeonato").select("id, titulo, categoria, inicio, fim, total_questoes, minutos, premio_xp, premio_moedas, premio_item, premiados, encerrado").eq("id", id).maybeSingle(), db.rpc("participantes_campeonato"),
    db.from("campeonato_inscricao").select("*").eq("campeonato_id", id).eq("usuario_id", aluno.id).maybeSingle(), db.from("simulado").select("id, finalizado_em").eq("campeonato_id", id).maybeSingle(),
  ]);
  if (!c) notFound();
  const [{ data: placar }, { data: item }] = await Promise.all([eu ? createAdminClient().rpc("placar_campeonato", { p_usuario: aluno.id, p_campeonato: id }) : { data: null }, c.premio_item ? db.from("loja_item").select("nome").eq("slug", c.premio_item).maybeSingle() : { data: null }]);
  const agora = new Date().toISOString();
  const aberto = !c.encerrado && c.fim > agora && c.inicio <= agora;
  const premios = [[c.premio_xp, "XP"], [c.premio_moedas, "Moedas"], [1, "Troféu no perfil"], ...(item ? [[1, item.nome]] : [])] as [number, string][];
  const regras = [`Use 1 ticket para entrar. São ${plural(c.total_questoes ?? 0, "questão", "questões")} em ${c.minutos} minutos, uma tentativa só.`, "Cada acerto soma pontos. No empate, vale quem terminou em menos tempo.", `Quando acabar, ${c.premiados === 1 ? "o primeiro colocado leva" : `os ${c.premiados} primeiros levam`} os prêmios.`];
  return (
    <Tela rodape={prova?.finalizado_em ? <LinkBotao href={`/simulado/${prova.id}/resultado`}>Ver meu resultado</LinkBotao> : !aberto ? <LinkBotao href="/ranqueadas">Ver outros campeonatos</LinkBotao> : eu ? <BotaoAcao passagem="questao" acao={comecarCampeonato.bind(null, id)}>{prova ? "Continuar prova" : "Começar prova"}</BotaoAcao>
      : perfil.tickets ? <BotaoAcao ocupado="Entrando…" acao={entrarNoCampeonato.bind(null, id)}>Entrar por 1 ticket</BotaoAcao> : <><Aviso tom="sol">Você está sem ticket. Bata a meta em 4 dias da semana ou troque moedas na loja.</Aviso><LinkBotao href="/loja/ticket">Ver ticket na loja</LinkBotao></>}>
      <Cabecalho voltar="/ranqueadas" fechar />
      <Selo tom="sol" className="mt-3 self-start">{c.categoria}</Selo>
      <h1 className="titulo mt-2 text-[26px] leading-tight">{c.titulo}</h1>
      <p className="mt-1 text-sm text-suave">{plural(Number(total?.find((t) => t.campeonato_id === id)?.total ?? 0), "participante", "participantes")} · {aberto ? `até ${diaCurto(hoje(new Date(c.fim)))} às ${horaLocal(c.fim)}` : c.inicio > agora ? `começa em ${diaCurto(hoje(new Date(c.inicio)))}` : "encerrado"}</p>
      <h2 className="mt-5 font-titulo text-lg font-bold">O que está valendo</h2>
      <ul className="mt-2.5 grid grid-cols-2 gap-2.5">{premios.map(([v, n]) => <li key={n} className="cartao flex h-[76px] flex-col items-center justify-center px-2 text-center"><span className="font-titulo text-xl font-bold text-sol-texto">{v}</span><span className="text-[13px] font-semibold text-texto">{n}</span></li>)}</ul>
      <h2 className="mt-5 font-titulo text-lg font-bold">Como funciona</h2>
      <ol className="mt-2.5 flex flex-col gap-2.5">{regras.map((r, i) => <li key={i} className="flex gap-3 text-[15px] leading-snug text-texto"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-agua-clara font-titulo text-sm font-bold text-agua">{i + 1}</span>{r}</li>)}</ol>
      {placar && placar.length > 0 && <><h2 className="mt-5 mb-2.5 font-titulo text-lg font-bold">Placar</h2><Lista itens={placar.map((l) => ({ ...l, posicao: Number(l.posicao), valor: plural(l.pontos, "ponto", "pontos") }))} /></>}
    </Tela>
  );
}
