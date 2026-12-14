import { publicConfig } from "@/lib/public-config";

/**
 * /ads.txt gerado a partir do client do AdSense (NEXT_PUBLIC_ADSENSE_CLIENT).
 * Sem client configurado responde 404, como o Google espera antes da aprovação.
 */
export function GET() {
  const client = publicConfig.adsenseClient;
  if (!client) return new Response("Not found", { status: 404 });
  const pub = client.replace(/^ca-/, "");
  return new Response(`google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
