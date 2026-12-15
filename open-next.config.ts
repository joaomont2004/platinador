// Configuração do OpenNext para rodar o site nos Cloudflare Workers.
// Tudo aqui cabe no plano Free da Cloudflare:
// - cache de páginas/"use cache" no Workers KV;
// - tags de revalidação (revalidateTag) no D1.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  tagCache: d1NextTagCache,
});
