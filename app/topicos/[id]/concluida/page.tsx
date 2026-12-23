import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Concluida } from "@/components/concluida";
import { LinkBotao } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";
import { carregarTopico } from "@/lib/dados/trilha";
import { iaLigada } from "@/lib/server/ia";

export const metadata: Metadata = { title: "Tópico concluído" };

export default async function TopicoConcluido({ params }: PageProps<"/topicos/[id]/concluida">) {
  const t = await carregarTopico((await params).id);
  if (!t.ciclo?.concluido_em) redirect(`/trilhas/${t.trilha.id}`);
  const { db } = await requireAluno();
  const [{ data: premios }, { count }] = await Promise.all([
    db.from("recompensa").select("xp").eq("topico_id", t.topico.id),
    db.from("cartao").select("id", { count: "exact", head: true }).eq("topico_id", t.topico.id),
  ]);
  const notas = (t.ciclo.conferencia as { nota: string }[] | null) ?? [];
  const bem = notas.filter((n) => n.nota === "lembrei").length;
  return (
    <Concluida titulo="Tópico concluído!" sobre={`${t.topico.titulo} · Unidade ${t.modulo.ordem}`} numeros={[
      { valor: `+${(premios ?? []).reduce((n, p) => n + p.xp, 0)}`, rotulo: "XP ganho", cor: "text-sol-texto" },
      { valor: notas.length ? `${bem}/${notas.length}` : "–", rotulo: "Lembrou bem", cor: "text-verde" },
      { valor: count ?? 0, rotulo: "Cartões" },
    ]}>
      <LinkBotao href={`/trilhas/${t.trilha.id}`}>Continuar trilha</LinkBotao>
      {(t.questoes > 0 || iaLigada()) && <LinkBotao href={`/topicos/${t.topico.id}/questoes`} variante="claro">Praticar com questões</LinkBotao>}
    </Concluida>
  );
}
