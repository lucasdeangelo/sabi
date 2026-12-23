import "server-only";

import { timingSafeEqual } from "node:crypto";

import { NextResponse } from "next/server";

import { requireServerEnv } from "@/lib/env.server";

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Rotas /api/cron/*: só com "Authorization: Bearer <CRON_SECRET>". Devolve a recusa, ou null se pode seguir. */
export function recusarSemSegredo(request: Request): NextResponse | null {
  const esperado = `Bearer ${requireServerEnv("CRON_SECRET")}`;
  if (safeEqual(request.headers.get("authorization") ?? "", esperado)) return null;
  return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
}
