import type { Metadata } from "next";
import Link from "next/link";

import { MesDaAgenda } from "@/components/agenda-cliente";
import { BotaoAcao, Removivel } from "@/components/cliente";
import { Cheio, Icone } from "@/components/icone";
import { Quadro } from "@/components/ui";
import { apagarLembrete } from "@/lib/acoes/pessoal";
import { requireAluno } from "@/lib/auth/session";
import { minhasTrilhas } from "@/lib/dados/estudo";
import { plural } from "@/lib/dados/revisoes";
import { diaComSemana, hoje, horaLocal, mesAno, somarDias } from "@/lib/domain/datas";

export const metadata: Metadata = { title: "Agenda" };
const valida = (d: unknown): d is string => typeof d === "string" && /^20\d{2}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(`${d}T12:00:00Z`)) && new Date(`${d}T12:00:00Z`).toISOString().startsWith(d);

export default async function Agenda({ searchParams }: PageProps<"/agenda">) {
  const { db, perfil } = await requireAluno();
  const p = await searchParams;
  const agora = hoje(), dia = valida(p.dia) ? p.dia : agora;
  const um = `${dia.slice(0, 8)}01`, prox = `${somarDias(um, 32).slice(0, 8)}01`, antes = `${somarDias(um, -1).slice(0, 8)}01`;
  const [{ data: lembretes }, { data: topicos }, { data: cartoes }, { data: estudos }, trilhas] = await Promise.all([
    db.from("lembrete").select("id, titulo, quando").gte("quando", `${um}T03:00:00Z`).lt("quando", `${prox}T03:00:00Z`).order("quando"),
    db.from("revisao_topico").select("proxima, topico_id, topico(titulo)").gte("proxima", um).lt("proxima", prox),
    db.from("cartao").select("proxima").gte("proxima", um).lt("proxima", prox).limit(2000),
    db.from("dia_estudo").select("dia, xp").gte("dia", um).lt("dia", prox).gt("xp", 0),
    minhasTrilhas(),
  ]);
  const ler = (lembretes ?? []).map((l) => ({ ...l, dia: hoje(new Date(l.quando)) }));
  const provas = trilhas.filter((t) => t.data_prova);
  const pontos = (d: string) => [provas.some((t) => t.data_prova === d) && "bg-coral", ler.some((l) => l.dia === d) && "bg-sol", ((topicos ?? []).some((r) => r.proxima === d) || (cartoes ?? []).some((c) => c.proxima === d)) && "bg-roxo-vivo"].filter(Boolean) as string[];
  const estudou = new Set((estudos ?? []).map((e) => e.dia));
  const inicio = somarDias(um, -new Date(`${um}T12:00:00Z`).getUTCDay());
  const dias = Array.from({ length: 42 }, (_, i) => somarDias(inicio, i));
  while (dias.length > 28 && dias[dias.length - 7] >= prox) dias.length -= 7;
  const doMes = (d: string) => d >= um && d < prox;
  const listas = Object.fromEntries(dias.filter(doMes).flatMap((d) => {
    const nc = (cartoes ?? []).filter((c) => c.proxima === d).length;
    const itens = [
      ...provas.filter((t) => t.data_prova === d).map((t) => <li key={t.id} className="cartao flex min-h-16 items-center gap-3 px-3.5 py-2"><Quadro icone="bandeira" tom="coral" /><span className="flex flex-col"><span className="font-semibold">Dia da prova</span><span className="text-[13px] text-suave">{t.titulo}</span></span></li>),
      ...ler.filter((l) => l.dia === d).map((l) => <Removivel key={l.id} className="cartao flex min-h-16 items-center gap-3 px-3.5 py-2"><Quadro icone="sino" tom="sol" /><span className="flex min-w-0 flex-1 flex-col"><span className="font-semibold break-words">{l.titulo}</span><span className="text-[13px] text-suave">Lembrete · {horaLocal(l.quando)}</span></span><BotaoAcao some acao={apagarLembrete.bind(null, l.id)} variante="nenhuma" rotulo={`Apagar lembrete ${l.titulo}`} className="flex size-11 items-center justify-center text-suave"><Icone nome="lixeira" tam={18} /></BotaoAcao></Removivel>),
      ...(topicos ?? []).filter((r) => r.proxima === d).map((r) => <li key={r.topico_id}><Link href={d <= agora ? `/revisoes/topico/${r.topico_id}` : `/topicos/${r.topico_id}`} className="cartao flex min-h-16 items-center gap-3 px-3.5 py-2"><Quadro icone="cartoes" tom="roxo" /><span className="flex flex-col"><span className="font-semibold">{r.topico?.titulo}</span><span className="text-[13px] text-suave">Revisão de tópico</span></span></Link></li>),
      ...(nc ? [<li key="cartoes"><Link href="/revisoes" className="cartao flex min-h-16 items-center gap-3 px-3.5 py-2"><Quadro icone="cartoes" tom="agua" /><span className="flex flex-col"><span className="font-semibold">{plural(nc, "cartão", "cartões")}</span><span className="text-[13px] text-suave">Revisão de cartões</span></span></Link></li>] : []),
    ];
    return itens.length ? [[d, itens]] : [];
  }));
  return (
    <MesDaAgenda key={um} mes={mesAno(um)} dias={dias.map((d) => ({ dia: d, nome: diaComSemana(d), estudou: estudou.has(d), pontos: pontos(d), doMes: doMes(d) }))} inicial={dia} hoje={agora} antes={antes} depois={prox} listas={listas}
      resumo={<div className="mt-3 flex min-h-16 items-center gap-3 rounded-[14px] bg-coral-claro px-3.5"><Cheio nome="chama" tam={30} className={perfil.ofensiva ? "text-coral" : "text-borda"} /><span className="flex flex-col"><span className="font-titulo text-[17px] font-semibold">{perfil.ofensiva ? plural(perfil.ofensiva, "dia seguido", "dias seguidos") : "Comece uma sequência"}</span><span className="text-[13px] text-[#8a2e0b]">{estudou.has(agora) || perfil.ultimo_estudo === agora ? "Você já estudou hoje" : perfil.ofensiva ? "Estude hoje para manter sua sequência" : "Um tópico ou uma revisão já conta"}</span></span></div>} />
  );
}
