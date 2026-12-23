import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

/** Há busca de conteúdo em andamento para o tópico? Só olha pedidos que vencem agora. */
export async function buscando(topico: string): Promise<boolean> {
  const { count } = await createAdminClient().from("fila_busca").select("id", { count: "exact", head: true })
    .eq("topico_id", topico).eq("status", "pendente").lt("tentativas", 2).lte("agendado_para", new Date(Date.now() + 15 * 60_000).toISOString());
  return Boolean(count);
}
