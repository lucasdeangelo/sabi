import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";

import { getServerEnv } from "@/lib/env.server";
import { COOKIE_SESSAO, semMemoria } from "@/lib/supabase/opcoes";
import type { Database } from "@/lib/supabase/types";

/**
 * O Supabase limita tentativas de login por IP, e o IP que ele vê é o deste servidor: sem repassar o do
 * visitante, um atacante gastaria o limite de todos. O repasse exige a chave secreta (sb_secret_…).
 */
async function doVisitante(secreta: string | undefined) {
  const ip = (await headers()).get("x-real-ip");
  return ip && secreta?.startsWith("sb_secret_") ? { chave: secreta, headers: { "sb-forwarded-for": ip } } : null;
}

/** Cliente com a sessão do aluno: toda consulta passa pelo RLS. `login`: use só para chamar db.auth. */
export async function createServerSupabaseClient(opcoes: { sessaoCurta?: boolean; login?: boolean } = {}) {
  const env = getServerEnv();
  const cookieStore = await cookies();
  const repasse = opcoes.login ? await doVisitante(env.SUPABASE_SERVICE_ROLE_KEY) : null;
  return createServerClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, repasse?.chave ?? env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: COOKIE_SESSAO,
    global: { fetch: semMemoria, headers: repasse?.headers },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(lista) {
        try {
          lista.forEach(({ name, value, options }) => {
            // "Manter conectado" desmarcado: cookie de sessão, some ao fechar o navegador.
            const o = opcoes.sessaoCurta && value ? { ...options, maxAge: undefined, expires: undefined } : options;
            cookieStore.set(name, value, o);
          });
        } catch {
          // Server Components não gravam cookies; o proxy.ts renova a sessão a cada pedido.
        }
      },
    },
  });
}
