import type { Metadata } from "next";
import Link from "next/link";

import { Icone } from "@/components/icone";
import { Paineis } from "@/components/paineis";
import { TopoRanqueadas } from "@/components/ranqueadas";
import { Quadro, Selo, Vazio } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { plural } from "@/lib/dados/revisoes";
import { diaCurto, hoje } from "@/lib/domain/datas";
import { nomeArena } from "@/lib/domain/progresso";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Ranqueadas" };
const VISTAS = [["abertos", "Abertos"], ["fechados", "Fechados"], ["meus", "Meus"]] as const;

export default async function Ranqueadas() {
  const { db, aluno, perfil } = await requireAluno();
  const [{ data: camps, error }, { data: total }, { data: meus }, { data: rank }] = await Promise.all([
    db.from("campeonato").select("id, titulo, categoria, inicio, fim, encerrado").order("fim", { ascending: false }).limit(100), db.rpc("participantes_campeonato"),
    db.from("campeonato_inscricao").select("campeonato_id").eq("usuario_id", aluno.id), createAdminClient().rpc("ranking_semana", { p_usuario: aluno.id }),
  ]);
  if (error) throw new Error(`Falha ao ler os campeonatos: ${error.message}`);
  const agora = new Date().toISOString();
  const inscrito = new Set((meus ?? []).map((m) => m.campeonato_id));
  const aberto = (c: { inicio: string; fim: string; encerrado: boolean }) => !c.encerrado && c.fim > agora;
  const listar = (lista: typeof camps, meus = false) => lista.length ? <ul className="mt-3.5 flex flex-col gap-2.5">{lista.map((c) => <li key={c.id}><Link href={`/ranqueadas/${c.id}`} className="cartao flex items-center gap-3 p-3.5"><Quadro icone="trofeu" tom="sol" tam={48} /><span className="flex min-w-0 flex-1 flex-col"><span className="text-xs font-semibold text-suave">{c.categoria}</span><span className="font-titulo leading-snug font-semibold">{c.titulo}</span><span className="text-[13px] text-suave">{plural(Number(total?.find((t) => t.campeonato_id === c.id)?.total ?? 0), "participante", "participantes")} · {aberto(c) ? (c.inicio > agora ? `começa ${diaCurto(hoje(new Date(c.inicio)))}` : `até ${diaCurto(hoje(new Date(c.fim)))}`) : "encerrado"}</span></span>{inscrito.has(c.id) ? <Selo tom="verde">Você está</Selo> : aberto(c) && <Selo tom="coral"><Icone nome="ticket" tam={13} />1</Selo>}</Link></li>)}</ul> : <Vazio titulo="Nenhum campeonato aqui" texto={meus ? "Entre em um campeonato aberto com 1 ticket." : "Quando houver um, ele aparece nesta lista."} />;
  const eu = rank?.find((r) => r.voce);
  const terceiro = rank?.[2];
  return (
    <>
      <TopoRanqueadas aba="campeonatos" />
      <Link href="/ranqueadas/geral" className="mt-4 flex items-center gap-3.5 rounded-2xl bg-roxo p-4 text-white shadow-botao-roxo"><span className="flex size-[52px] shrink-0 items-center justify-center rounded-2xl bg-white/15"><Icone nome="escudo" tam={28} /></span><span className="flex flex-1 flex-col"><span className="text-[13px]">Arena {nomeArena(perfil.arena)}</span><span className="font-titulo text-lg leading-tight font-bold">{eu && Number(eu.xp) > 0 ? `Você está em ${eu.posicao}º lugar` : "Estude para entrar no ranking"}</span><span className="text-[13px]">{eu && Number(eu.posicao) <= 3 && Number(eu.xp) > 0 ? "Você sobe de arena se terminar assim" : terceiro ? `Faltam ${Math.max(1, Number(terceiro.xp) - Number(eu?.xp ?? 0) + 1)} XP para o 3º lugar` : "Os 3 primeiros da semana sobem"}</span></span><Icone nome="avancar" tam={18} /></Link>
      <Paineis className="mt-4" rota="/ranqueadas" parametro="ver" opcoes={VISTAS} paineis={{ abertos: listar(camps.filter(aberto)), fechados: listar(camps.filter((c) => !aberto(c))), meus: listar(camps.filter((c) => inscrito.has(c.id)), true) }} />
      <p className="mt-4 text-[13px] leading-snug text-suave">Você tem {plural(perfil.tickets, "ticket", "tickets")}. Bata a meta em 4 dias da semana e ganhe mais 1.</p>
    </>
  );
}
