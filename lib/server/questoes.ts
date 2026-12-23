import "server-only";

import { criarQuestoes, MODELO_VOLUME } from "@/lib/server/ia";
import { createAdminClient } from "@/lib/supabase/admin";

/** Cria questões com IA para um tópico e grava. Com `base`, completa enunciados do aluno sem gabarito. */
export async function gerarQuestoes(topicoId: string, qtd: number, base: string[] = []): Promise<number> {
  const db = createAdminClient();
  const { data: t, error } = await db.from("topico").select("titulo, pergunta_guia(texto, ordem), modulo!inner(trilha!inner(titulo, publico, nivel))").eq("id", topicoId).single();
  if (error) throw new Error(error.message);
  const novas = await criarQuestoes({
    topico: t.titulo, trilha: t.modulo.trilha.titulo, publico: t.modulo.trilha.publico, nivel: t.modulo.trilha.nivel,
    perguntas: t.pergunta_guia.sort((a, b) => a.ordem - b.ordem).map((p) => p.texto),
  }, qtd, base);
  if (!novas.length) return 0;
  const { error: e } = await db.from("questao").insert(novas.map((q) => ({ ...q, topico_id: topicoId, origem: "ia", modelo: MODELO_VOLUME })));
  if (e) throw new Error(e.message);
  return novas.length;
}
