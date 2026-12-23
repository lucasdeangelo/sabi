import "server-only";

import { cache } from "react";

import { requireAluno } from "@/lib/auth/session";
import { hoje } from "@/lib/domain/datas";

/** Trilhas em que o aluno entrou, da mais recente para a mais antiga. */
export const minhasTrilhas = cache(async () => {
  const { db } = await requireAluno();
  const { data, error } = await db.from("trilha_aluno").select("minutos_dia, data_prova, inscrito_em, trilha!inner(id, titulo, situacao, publico, area)").order("ultimo_acesso", { ascending: false }).limit(50);
  if (error) throw new Error(`Falha ao ler suas trilhas: ${error.message}`);
  return (data ?? []).map((x) => ({ ...x.trilha, minutos_dia: x.minutos_dia, data_prova: x.data_prova, inscrito_em: x.inscrito_em }));
});

export const diaDeHoje = cache(async () => {
  const { db, aluno } = await requireAluno();
  const { data } = await db.from("dia_estudo").select("*").eq("usuario_id", aluno.id).eq("dia", hoje()).maybeSingle();
  return data ?? { xp: 0, minutos: 0, questoes: 0, acertos: 0, revisoes: 0, meta_batida: false };
});
