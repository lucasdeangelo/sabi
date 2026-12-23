import { createServerSupabaseClient } from "@/lib/supabase/server";

/** Conta apagada com a sessão ainda aberta neste aparelho: limpa o login. Para conta que existe, não faz nada. */
export async function GET() {
  const db = await createServerSupabaseClient();
  const { data, error } = await db.auth.getUser();
  const existe = Boolean(data.user) || (error !== null && (error.status ?? 500) >= 500);
  if (!existe) await db.auth.signOut({ scope: "local" });
  return new Response(null, { status: 303, headers: { Location: existe ? "/inicio" : "/entrar" } });
}
