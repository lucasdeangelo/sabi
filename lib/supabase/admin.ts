import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getServerEnv, requireServerEnv } from "@/lib/env.server";
import { semMemoria } from "@/lib/supabase/opcoes";
import type { Database } from "@/lib/supabase/types";

let cached: SupabaseClient<Database> | null = null;

/** Service role: ignora o RLS. Toda consulta feita com ele DEVE filtrar pelo id de um usuário já verificado. */
export function createAdminClient(): SupabaseClient<Database> {
  cached ??= createClient<Database>(getServerEnv().NEXT_PUBLIC_SUPABASE_URL, requireServerEnv("SUPABASE_SERVICE_ROLE_KEY"), {
    global: { fetch: semMemoria },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return cached;
}
