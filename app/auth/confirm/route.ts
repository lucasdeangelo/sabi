import type { EmailOtpType } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";

import { safeRelativePath } from "@/lib/safe-path";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const TIPOS: EmailOtpType[] = ["signup", "recovery", "email", "email_change", "invite", "magiclink"];

/** Links de confirmação de conta e de nova senha. */
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const tokenHash = p.get("token_hash");
  const tipo = p.get("type") as EmailOtpType | null;
  const code = p.get("code");
  const db = await createServerSupabaseClient({ login: true });
  let ok = false;
  if (tokenHash && tipo && TIPOS.includes(tipo)) ok = !(await db.auth.verifyOtp({ token_hash: tokenHash, type: tipo })).error;
  else if (code) ok = !(await db.auth.exchangeCodeForSession(code)).error;
  // Endereço relativo: não depende do cabeçalho Host, que o pedido pode forjar.
  return new Response(null, { status: 303, headers: { Location: ok ? safeRelativePath(p.get("next"), "/inicio") : "/entrar?erro=link" } });
}
