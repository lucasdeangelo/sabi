import type { Metadata } from "next";

import { Avatar } from "@/components/avatar";
import { Lista, TopoRanqueadas } from "@/components/ranqueadas";
import { LinkBotao, Vazio } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { nomeArena } from "@/lib/domain/progresso";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Ranking geral" };
const PODIO = [{ altura: 64, base: "bg-agua-clara text-agua" }, { altura: 84, base: "bg-sol-claro text-sol-texto" }, { altura: 48, base: "bg-coral-claro text-coral-texto" }];

export default async function RankingGeral() {
  const { aluno, perfil } = await requireAluno();
  const { data, error } = await createAdminClient().rpc("ranking_semana", { p_usuario: aluno.id });
  if (error) throw new Error(`Falha ao ler o ranking: ${error.message}`);
  const lista = data.map((r) => ({ ...r, posicao: Number(r.posicao), valor: `${Number(r.xp).toLocaleString("pt-BR")} XP` }));
  const comXp = data.some((r) => Number(r.xp) > 0);
  const podio = lista.length >= 3 && Number(data[2].xp) > 0 ? [lista[1], lista[0], lista[2]] : null;
  return (
    <>
      <TopoRanqueadas aba="geral" />
      <div className="mt-4 flex justify-between text-[13px] font-semibold"><span>Arena {nomeArena(perfil.arena)} · esta semana</span><span className="text-agua">Top 3 sobem de arena</span></div>
      {!comXp ? <Vazio titulo="A semana está começando" texto="Ninguém da sua arena pontuou ainda. Faça um tópico ou uma revisão e saia na frente."><LinkBotao href="/inicio">Estudar agora</LinkBotao></Vazio> : <>
        {podio && <section aria-label="Pódio" className="mt-4 grid grid-cols-3 items-end gap-2">{podio.map((p, i) => <div key={p.posicao} className="flex min-w-0 flex-col items-center"><Avatar nome={p.nome} icone={p.icone} moldura={p.moldura} tam={i === 1 ? 64 : 52} /><span className="mt-1 max-w-full truncate font-titulo text-[15px] font-semibold">{p.voce ? "Você" : p.nome}</span><span className="text-xs font-semibold text-suave">{p.valor}</span><span className={`mt-1.5 flex w-full items-center justify-center rounded-t-2xl font-titulo text-2xl font-extrabold ${PODIO[i].base}`} style={{ height: PODIO[i].altura }}>{p.posicao}</span></div>)}</section>}
        <div className={podio ? "" : "mt-4"}>{(podio ? lista.slice(3) : lista).length > 0 && <Lista itens={podio ? lista.slice(3) : lista} />}</div>
        <p className="mt-3 text-[13px] leading-snug text-suave">Conta o XP de segunda a domingo. Aparecem só o primeiro nome e o ícone.</p>
      </>}
    </>
  );
}
