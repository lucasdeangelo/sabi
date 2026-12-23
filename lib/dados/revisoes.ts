import "server-only";

import { cache } from "react";

import { requireAluno } from "@/lib/auth/session";
import { hoje, somarDias } from "@/lib/domain/datas";
import { intercalar } from "@/lib/domain/revisao";

export const revisoesDeHoje = cache(async () => {
  const { db } = await requireAluno();
  const dia = hoje();
  const fim = somarDias(dia, 7);
  const [{ data: tops, error }, { data: carts, error: e2 }] = await Promise.all([
    db.from("revisao_topico").select("topico_id, proxima, degrau, topico!inner(titulo, modulo!inner(id, ordem, titulo))").lte("proxima", fim).order("proxima").limit(500),
    db.from("cartao").select("id, proxima").lte("proxima", fim).limit(1000),
  ]);
  if (error || e2) throw new Error(`Falha ao ler as revisões: ${(error ?? e2)!.message}`);
  const topicos = intercalar((tops ?? []).filter((t) => t.proxima <= dia), (t) => t.topico.modulo.id);
  const cartoes = (carts ?? []).filter((c) => c.proxima <= dia).length;
  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = somarDias(dia, i + 1);
    return { dia: d, n: (tops ?? []).filter((t) => t.proxima === d).length + (carts ?? []).filter((c) => c.proxima === d).length };
  });
  return { dia, topicos, cartoes, dias, total: topicos.length + cartoes, minutos: topicos.length * 5 + Math.ceil(cartoes * 0.5) };
});

export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
export const resumoRevisoes = (t: number, c: number) =>
  [t && plural(t, "tópico", "tópicos"), c && plural(c, "cartão", "cartões")].filter(Boolean).join(" e ");
