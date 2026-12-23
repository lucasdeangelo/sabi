import { NextResponse, type NextRequest } from "next/server";

import { publicOrigin } from "@/lib/request-origin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const origem = request.headers.get("origin");
  if (origem && origem !== publicOrigin(request)) return NextResponse.json({ erro: "Origem inválida" }, { status: 403 });
  await (await createServerSupabaseClient()).auth.signOut({ scope: "local" });
  return new Response(null, { status: 303, headers: { Location: "/" } });
}
