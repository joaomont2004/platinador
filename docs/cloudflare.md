# Hospedagem na Cloudflare (Workers Free)

O site roda nos Cloudflare Workers com o adaptador
[OpenNext](https://opennext.js.org/cloudflare). O plano Free permite uso
comercial (anúncios), então serve de produção sem custo.

## O que mudou em relação à Vercel

| Vercel                    | Cloudflare                                                      |
| ------------------------- | --------------------------------------------------------------- |
| `next build`              | `npm run cf:build` (Next build + bundle do Worker)              |
| Data Cache (`use cache`)  | Workers KV (`NEXT_INC_CACHE_KV`)                                |
| `revalidateTag`           | D1 (`NEXT_TAG_CACHE_D1`, tabela criada no deploy)               |
| Vercel Cron (vercel.json) | Cron Trigger em `wrangler.jsonc` (07:00 UTC = 04:00 BRT)        |
| Env vars no painel        | `vars` em `wrangler.jsonc` + segredos com `wrangler secret put` |

O cron chama a mesma rota `/api/cron/sync-games` com `CRON_SECRET`
(ver `cloudflare/worker.ts`). O `vercel.json` continua valendo enquanto a
Vercel estiver no ar.

## Comandos

- `npm run cf:build`: gera `.open-next/`.
- `npm run cf:deploy`: publica o build atual. Não mexe no banco e não precisa
  de `.env.local`: o Worker lê os segredos que foram cadastrados no wrangler. Rode `npm run cf:build` antes.
- `npm run db:migrate`: aplica migrações novas. Rode à parte, só quando houver
  migração nova, com `DATABASE_URL` no `.env.local` (enquanto a Vercel estiver
  no ar, o build de produção dela já faz isso).
- `npm run cf:preview`: build + servidor local do Worker (porta 8787). Precisa
  de um `.dev.vars` com as mesmas variáveis do `.env.local`.

## Primeiro deploy (feito pelo dono da conta)

1. Criar conta grátis na Cloudflare.
2. `npx wrangler login`.
3. Segredos (um por vez, colando o valor quando pedir):
   `npx wrangler secret put STEAM_API_KEY`, `DATABASE_URL`, `SESSION_SECRET`,
   `CRON_SECRET` e, se houver, `SENTRY_DSN`.
4. `npm run cf:build`, depois `npx wrangler deploy` (só na primeira vez: cria
   o KV e o D1 e liga os dois ao Worker; se perguntar, escolha criar novos) e
   por fim `npm run cf:deploy` (preenche o cache e a tabela de tags). Sem o
   `wrangler deploy` antes, o `cf:deploy` falha com "No KV namespace ID found".
   Nos deploys seguintes basta `npm run cf:build && npm run cf:deploy`.
5. Testar em `https://platinador.<subdominio>.workers.dev` (lembrar de ajustar
   `APP_URL` em `wrangler.jsonc` para esse endereço durante o teste, por
   causa do retorno do login Steam).
6. Domínio: em Workers > platinador > Settings > Domains, adicionar
   `platinador.com` (o domínio precisa estar na mesma conta Cloudflare).

Alternativa sem terminal: Workers Builds (conectar o repositório no painel),
com build `npm run cf:build` e deploy `npx opennextjs-cloudflare deploy`.

## Medições (14/12/2026, local com wrangler dev)

- Worker: 11,3 MB sem compressão, **2,38 MB com gzip** (limite do Free: 3 MB).
  Os guias ficam no banco, então o tamanho não cresce com mais guias.
- CPU por página (estimativa local, processo inteiro): 2–5 ms (limite do
  Free: 10 ms por requisição; espera de rede/banco não conta).
- Todas as páginas públicas, sitemap, robots, ads.txt, health, redirecionamento
  de idioma, redirecionamento de área logada e início do login Steam ok.
- Cron testado: sincronizou e invalidou a tag `game-374320` no D1.

## Riscos conhecidos

- O OpenNext avisa que Cache Components "ainda não têm suporte completo" e que
  o `proxy.ts` (middleware Node) é experimental. Nos testes funcionou; o log
  mostrou um aviso isolado "Failed to parse postponed state" sem afetar a
  resposta. Vale acompanhar as versões do `@opennextjs/cloudflare`.
- Margem de ~600 KB no tamanho do Worker. Se passar de 3 MB, o primeiro
  candidato a sair é o Sentry no servidor.
- O KV do plano Free tem limite diário de gravações (conferir o valor atual
  no painel). Cada página revalidada grava no KV; com o cache atual de
  horas/dias, o volume esperado é baixo.
