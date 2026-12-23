import type { Metadata } from "next";
import Link from "next/link";

import { LinkBotao, Vazio } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { minhasTrilhas } from "@/lib/dados/estudo";
import { plural } from "@/lib/dados/revisoes";
import { carregarTrilha } from "@/lib/dados/trilha";
import { hoje, somarDias } from "@/lib/domain/datas";

export const metadata: Metadata = { title: "Domínio" };
const NIVEIS = [["Visto", "passou pelo ciclo do tópico uma vez.", "bg-[#9fb4b6]"], ["Praticado", "lembrou bem em 1 revisão espaçada.", "bg-[#f2b53a]"], ["Consolidado", "lembrou bem em 3 revisões seguidas, a última com 21 dias.", "bg-[#1f9d5c]"]] as const;

export default async function Dominio({ searchParams }: PageProps<"/dominio">) {
  const { db } = await requireAluno();
  const { trilha } = await searchParams;
  const minhas = (await minhasTrilhas()).filter((t) => t.situacao === "pronta");
  const escolhida = minhas.find((t) => t.id === trilha) ?? minhas[0];
  const topo = <header className="pt-2"><h1 className="titulo text-[26px]">Domínio</h1><p className="text-sm text-suave">O que você ainda lembra, não quanto estudou</p></header>;
  if (!escolhida) return <>{topo}<Vazio titulo="Ainda sem trilhas" texto="Entre em uma trilha e conclua um tópico para ver seu domínio."><LinkBotao href="/explorar">Ver temas</LinkBotao></Vazio></>;
  const t = await carregarTrilha(escolhida.id);
  const ids = t.topicos.map((x) => x.id);
  const [{ data: revs }, { data: feitas }] = await Promise.all([
    db.from("revisao_topico").select("topico_id, dominio, esquecimentos, proxima, topico(titulo)").in("topico_id", ids),
    db.from("revisao_feita").select("nota, no_prazo").gte("criado_em", `${somarDias(hoje(), -30)}T03:00:00Z`).limit(2000),
  ]);
  const n = (d: string) => (revs ?? []).filter((r) => r.dominio === d).length;
  const cons = n("consolidado"), prat = n("praticado"), visto = n("visto"), total = ids.length || 1;
  const pct = (k: number) => (feitas?.length ? `${Math.round((k / feitas.length) * 100)}%` : "–");
  const esquecidos = (revs ?? []).filter((r) => r.esquecimentos > 0).sort((a, b) => b.esquecimentos - a.esquecimentos).slice(0, 5);
  return (
    <div className="flex flex-col gap-3">
      {topo}
      {minhas.length > 1 && <nav aria-label="Trilha" className="deslizar -mx-5 gap-2 px-5">{minhas.map((m) => <Link key={m.id} href={`/dominio?trilha=${m.id}`} aria-current={m.id === escolhida.id ? "true" : undefined} className={`flex h-10 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-semibold ${m.id === escolhida.id ? "border-agua bg-agua text-white" : "border-linha bg-white"}`}>{m.titulo}</Link>)}</nav>}
      <section className="cartao flex flex-col gap-2.5 px-4 py-3.5">
        <p className="flex items-baseline gap-2"><span className="font-titulo text-[32px] leading-none font-bold text-verde">{cons}</span><span className="text-sm font-semibold text-texto">de {plural(ids.length, "tópico consolidado", "tópicos consolidados")}</span></p>
        <div role="img" aria-label={`${cons} consolidados, ${prat} praticados, ${visto} vistos`} className="flex h-2.5 overflow-hidden rounded-full bg-trilho"><span className={NIVEIS[2][2]} style={{ width: `${(cons / total) * 100}%` }} /><span className={NIVEIS[1][2]} style={{ width: `${(prat / total) * 100}%` }} /><span className={NIVEIS[0][2]} style={{ width: `${(visto / total) * 100}%` }} /></div>
        <ul className="flex flex-col gap-2">{NIVEIS.map(([nome, regra, cor], i) => <li key={nome} className="flex items-start gap-2 text-[13px] leading-snug text-texto"><span aria-hidden className={`mt-[5px] size-2 shrink-0 rounded-full ${cor}`} /><span><b className="text-tinta">{nome} ({[visto, prat, cons][i]}):</b> {regra}</span></li>)}</ul>
      </section>
      <dl className="grid grid-cols-2 gap-2.5">{[[pct((feitas ?? []).filter((f) => f.no_prazo).length), "revisões feitas no prazo, últimos 30 dias"], [pct((feitas ?? []).filter((f) => f.nota === "lembrei" || f.nota === "facil").length), "das revisões você lembrou bem"]].map(([v, r]) => <div key={r} className="cartao flex flex-col-reverse justify-end px-4 py-3.5"><dt className="text-xs text-suave">{r}</dt><dd className="font-titulo text-[22px] font-bold">{v}</dd></div>)}</dl>
      {esquecidos.length > 0 && <section className="cartao flex flex-col gap-2 px-4 py-3.5"><h2 className="font-titulo text-[15px] font-bold">Mais esquecidos</h2>{esquecidos.map((e) => <div key={e.topico_id} className="flex items-center gap-2.5"><span className="flex flex-1 flex-col"><span className="text-sm font-semibold">{e.topico?.titulo}</span><span className="text-xs text-coral-texto">Esqueceu em {plural(e.esquecimentos, "revisão", "revisões")}</span></span><Link href={e.proxima <= hoje() ? `/revisoes/topico/${e.topico_id}` : `/topicos/${e.topico_id}`} className="flex h-10 shrink-0 items-center rounded-[10px] bg-agua-clara px-3 text-[13px] font-semibold text-agua">{e.proxima <= hoje() ? "Revisar agora" : "Ver conteúdos"}</Link></div>)}</section>}
    </div>
  );
}
