import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { Prova } from "@/components/prova";
import { requireAluno } from "@/lib/auth/session";
import { exigirId } from "@/lib/dados/trilha";
import { iaLigada } from "@/lib/server/ia";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Questões" };

export default async function FazerProva({ params }: PageProps<"/simulado/[id]">) {
  const { db, aluno } = await requireAluno();
  const id = exigirId((await params).id);
  const { data: s } = await db.from("simulado").select("*").eq("id", id).maybeSingle();
  if (!s) notFound();
  if (s.finalizado_em) redirect(`/simulado/${id}/resultado`);
  // Pelo servidor: questões de campeonato podem ser de trilhas em que o aluno não entrou. O gabarito não é lido aqui.
  const admin = createAdminClient();
  const [{ data: qs, error }, { data: rs }] = await Promise.all([
    admin.from("questao").select("id, enunciado, alternativas, topico!inner(titulo, modulo!inner(area, trilha!inner(area)))").in("id", s.questoes),
    admin.from("resposta").select("questao_id").eq("simulado_id", id).eq("usuario_id", aluno.id),
  ]);
  if (error) throw new Error(error.message);
  const porId = new Map((qs ?? []).map((q) => [q.id, q]));
  const questoes = s.questoes.flatMap((x) => {
    const q = porId.get(x);
    return q ? [{ id: q.id, enunciado: q.enunciado, alternativas: q.alternativas as { letra: string; texto: string }[], topico: q.topico.titulo, area: q.topico.modulo.area ?? q.topico.modulo.trilha.area ?? "Geral" }] : [];
  });
  return <Prova id={id} questoes={questoes} respondidas={(rs ?? []).map((r) => r.questao_id).filter((x) => porId.has(x))} prazo={s.prazo_em} noFim={s.gabarito_no_fim} sabi={iaLigada()}
    sair={s.tipo === "licao" && s.topico_id ? `/topicos/${s.topico_id}` : s.tipo === "campeonato" ? `/ranqueadas/${s.campeonato_id}` : "/simulado"} />;
}
