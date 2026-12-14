import { redirect } from "next/navigation";
import { connection } from "next/server";
import { env } from "@/env";
import { buildLoginUrl } from "@/lib/auth/steam-openid";

/** Inicia o login: manda para a Steam com return_to fixo do nosso domínio. */
export async function GET() {
  await connection(); // sempre em tempo de requisição, nunca prerenderizado
  redirect(buildLoginUrl(env().APP_URL));
}
