import type { Metadata } from "next";
import Link from "next/link";

import { Avatar } from "@/components/avatar";
import { Cheio, Icone, Moeda } from "@/components/icone";
import { AbasMedalhas } from "@/components/pessoal-cliente";
import { Barra, Quadro } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { plural } from "@/lib/dados/revisoes";
import { medalhas, nivel, nomeArena } from "@/lib/domain/progresso";

export const metadata: Metadata = { title: "Perfil" };

export default async function Perfil() {
  const { db, perfil } = await requireAluno();
  const n = nivel(perfil.xp);
  const conta = { count: "exact" as const, head: true };
  const [topicos, consolidados, acertos, revisoes, simulados, { data: conq }] = await Promise.all([
    db.from("ciclo").select("topico_id", conta).not("concluido_em", "is", null), db.from("revisao_topico").select("topico_id", conta).eq("dominio", "consolidado"),
    db.from("resposta").select("questao_id", conta).eq("correta", true), db.from("revisao_feita").select("nota", conta),
    db.from("simulado").select("id", conta).eq("tipo", "simulado").not("finalizado_em", "is", null), db.from("conquista").select("slug"),
  ]);
  const lista = medalhas({
    topicos: topicos.count ?? 0, consolidados: consolidados.count ?? 0, maiorOfensiva: perfil.maior_ofensiva, acertos: acertos.count ?? 0, revisoes: revisoes.count ?? 0,
    simulados: simulados.count ?? 0, arena: perfil.arena, campeonatos: (conq ?? []).filter((c) => c.slug.startsWith("campeonato-")).length,
  });
  const stats = [
    { v: plural(perfil.ofensiva, "dia", "dias"), r: "Sequência", href: "/agenda", fundo: "bg-coral-claro", i: <Cheio nome="chama" tam={20} className="text-coral" /> },
    { v: perfil.moedas.toLocaleString("pt-BR"), r: "Moedas", href: "/loja", fundo: "bg-sol-claro", i: <Moeda tam={20} /> },
    { v: nomeArena(perfil.arena), r: "Arena", href: "/ranqueadas/geral", fundo: "bg-roxo-claro", i: <Icone nome="escudo" className="text-roxo" /> },
    { v: String(lista.filter((m) => m.tem).length), r: "Conquistas", href: "#conquistas", fundo: "bg-agua-clara", i: <Cheio nome="estrela" tam={20} className="text-agua-viva" /> },
  ];
  return (
    <>
      <header className="flex h-14 items-center justify-between"><h1 className="titulo text-[28px]">Perfil</h1><Link href="/ajustes" aria-label="Ajustes" className="flex size-11 items-center justify-center rounded-full border border-linha bg-white"><Icone nome="engrenagem" /></Link></header>
      <div className="mt-1 flex flex-col items-center"><span className="relative"><Avatar nome={perfil.nome} icone={perfil.icone} moldura={perfil.moldura} tam={96} /><Link href="/perfil/editar" aria-label="Editar perfil" className="absolute -right-1 -bottom-1 flex size-11 items-center justify-center rounded-full border-[3px] border-fundo bg-agua text-white"><Icone nome="lapis" tam={16} /></Link></span><h2 className="mt-2 max-w-full truncate font-titulo text-2xl font-bold">{perfil.nome}</h2></div>
      <div className="mt-2.5"><div className="mb-1 flex justify-between text-[13px] font-semibold text-texto"><span>Nível {n.nivel}</span><span>Faltam {n.falta} XP</span></div><Barra pct={n.pct} rotulo={`Progresso para o nível ${n.nivel + 1}`} cor="bg-agua-viva" className="h-3" /></div>
      <div className="mt-4 grid grid-cols-2 gap-2.5">{stats.map((s) => <Link key={s.r} href={s.href} className="cartao flex h-[68px] items-center gap-2.5 px-3"><span className={`flex size-[38px] shrink-0 items-center justify-center rounded-xl ${s.fundo}`}>{s.i}</span><span className="flex min-w-0 flex-col"><span className="truncate font-titulo text-[17px] leading-tight font-semibold">{s.v}</span><span className="text-xs font-semibold text-suave">{s.r}</span></span></Link>)}</div>
      <section id="conquistas" className="mt-5"><h2 className="font-titulo text-xl font-semibold">Conquistas</h2><AbasMedalhas itens={lista} /></section>
      <nav aria-label="Seu estudo" className="cartao mt-4 px-3.5">{([["/dominio", "Meu domínio", "grafico", "agua"], ["/desempenho", "Desempenho", "bandeira", "roxo"], ["/plano", "Plano de estudos", "calendario", "sol"]] as const).map(([h, t, i, c]) => <Link key={h} href={h} className="flex min-h-14 items-center gap-3 border-b border-linha py-2 last:border-0"><Quadro icone={i} tom={c} tam={36} /><span className="flex-1 font-semibold">{t}</span><Icone nome="avancar" tam={16} className="text-suave" /></Link>)}</nav>
    </>
  );
}
