import { connection } from "next/server";
import { googleVerification } from "@/lib/seo/verification";

/**
 * Arquivo de verificação do Search Console (/googleXXXX.html, reescrito
 * para cá no next.config). Só responde o arquivo configurado em
 * GOOGLE_SITE_VERIFICATION; qualquer outro nome dá 404.
 */
export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/google-verification/[file]">,
) {
  await connection();
  const { file } = await ctx.params;
  if (!googleVerification().files.includes(file)) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(`google-site-verification: ${file}`, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
