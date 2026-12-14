import { NextResponse, type NextRequest } from "next/server";
import { hasLocale, pickLocale } from "@/i18n/config";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/cookie-config";

/**
 * - Sem prefixo de idioma: redireciona para /pt ou /en (Accept-Language).
 * - Área logada sem cookie: manda para o login (checagem otimista, sem banco;
 *   a validação real fica em lib/auth/dal.ts).
 * - Renova o maxAge do cookie de sessão (sessão deslizante).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";

  if (!hasLocale(first)) {
    const locale = pickLocale(request.headers.get("accept-language"));
    const url = new URL(
      `/${locale}${pathname === "/" ? "" : pathname}${search}`,
      request.url,
    );
    return NextResponse.redirect(url, 308);
  }

  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  if (!cookie && /^\/(pt|en)\/(conta|perfil|editor)(\/|$)/.test(pathname)) {
    return NextResponse.redirect(new URL("/auth/steam", request.url));
  }

  const res = NextResponse.next();
  if (cookie && request.method === "GET") {
    res.cookies.set(SESSION_COOKIE, cookie, sessionCookieOptions);
  }
  return res;
}

export const config = {
  // Tudo menos internos, rotas de API/auth e arquivos com extensão.
  matcher: ["/((?!_next/|api/|auth/|.*\\.[a-z0-9]+$).*)"],
};
