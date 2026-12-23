import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { COOKIE_SESSAO } from "@/lib/supabase/opcoes";

const PUBLICAS = ["/", "/conhecer", "/entrar", "/criar-conta", "/esqueci-senha", "/auth", "/privacidade"];
const SO_VISITANTE = ["/", "/entrar", "/criar-conta"];

const ehPublica = (p: string) => PUBLICAS.some((x) => p === x || (x !== "/" && p.startsWith(`${x}/`)));

/**
 * Renova o cookie da sessão e manda visitantes para o login.
 * É só uma checagem otimista: toda página e toda ação privada verificam o aluno de novo.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  // "Manter conectado" desmarcado (ver entrar): a renovação também grava cookie de sessão.
  const sessaoCurta = request.cookies.get("sf-sessao")?.value === "curta";
  const supabase = createServerClient(url, key, {
    cookieOptions: COOKIE_SESSAO,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(lista) {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, sessaoCurta && value ? { ...options, maxAge: undefined, expires: undefined } : options),
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const logado = Boolean(data?.claims?.sub);
  const { pathname, searchParams, search } = request.nextUrl;

  const irPara = (caminho: string, busca = "") => {
    const destino = request.nextUrl.clone();
    destino.pathname = caminho;
    destino.search = busca;
    const r = NextResponse.redirect(destino);
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  // O Supabase cai na raiz ("/?code=…") quando o endereço não está na lista dele.
  if (pathname === "/" && (searchParams.has("code") || searchParams.has("token_hash"))) return irPara("/auth/confirm", search);
  if (!logado && !ehPublica(pathname)) return irPara("/entrar", `?next=${encodeURIComponent(pathname)}`);
  if (logado && SO_VISITANTE.includes(pathname)) return irPara("/inicio");

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  // As rotas /api verificam a sessão ou o segredo sozinhas.
  matcher: ["/((?!api/|_next/static|_next/image|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|webp|ico|js)$).*)"],
};
