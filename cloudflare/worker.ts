/**
 * Entrada do Worker na Cloudflare. Reaproveita o handler gerado pelo OpenNext
 * (.open-next/worker.js, criado por `npm run cf:build`) e acrescenta o Cron
 * Trigger, já que o Vercel Cron não existe aqui: o cron chama a própria rota
 * /api/cron/sync-games com o CRON_SECRET, do mesmo jeito que a Vercel fazia.
 *
 * Fica fora do tsconfig porque importa um arquivo gerado no build.
 */
import handler from "../.open-next/worker.js";

type Env = { CRON_SECRET?: string; APP_URL?: string };
type Ctx = { waitUntil(promise: Promise<unknown>): void };

const worker = {
  fetch: handler.fetch,

  async scheduled(_controller: unknown, env: Env, ctx: Ctx) {
    // APP_URL vem de "vars" no wrangler.jsonc.
    const base = env.APP_URL ?? "http://localhost";
    const request = new Request(`${base}/api/cron/sync-games`, {
      headers: { authorization: `Bearer ${env.CRON_SECRET ?? ""}` },
    });
    ctx.waitUntil(
      handler.fetch(request, env, ctx).then(async (res: Response) => {
        console.log("[cron] sync-games", res.status, await res.text());
      }),
    );
  },
};

export default worker;

// Durable Objects exportados pelo OpenNext (não usados na config atual,
// mas o wrangler espera encontrá-los se algum dia forem ligados).
export {
  DOQueueHandler,
  DOShardedTagCache,
  BucketCachePurge,
} from "../.open-next/worker.js";
