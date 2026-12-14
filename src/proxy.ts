import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/cookie-config";

/**
 * Checagem otimista (só olha o cookie, sem banco): manda para o login quem
 * abre área logada sem cookie, e renova o maxAge do cookie (sessão
 * deslizante). A validação real fica em lib/auth/dal.ts.
 */
export function proxy(request: NextRequest) {
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  const { pathname } = request.nextUrl;

  if (!cookie && pathname.startsWith("/conta")) {
    return NextResponse.redirect(new URL("/auth/steam", request.url));
  }

  const res = NextResponse.next();
  if (cookie && request.method === "GET") {
    res.cookies.set(SESSION_COOKIE, cookie, sessionCookieOptions);
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|auth/).*)"],
};
