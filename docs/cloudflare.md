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
| Vercel Analytics          | não carrega (só existe na Vercel)                               |
| Sentry no servidor        | desligado (ver "Tamanho do Worker"); no navegador continua      |

O cron chama a mesma rota `/api/cron/sync-games` com `CRON_SECRET`
(ver `cloudflare/worker.ts`). O `vercel.json` continua valendo enquanto a
Vercel estiver no ar.

## Domínio: um lugar só

O endereço do site fora da Vercel fica em **`vars.APP_URL` no `wrangler.jsonc`**
(hoje `https://platinador.com.br`). Ele vale para tudo: links canônicos e sitemap
(gerados no build), volta do login Steam, cron, links do bot do Discord e a
extensão (`npm run ext:build` gera `extension-dist/` com esse endereço). Para
trocar o domínio: edite essa linha, rode `npm run cf:build` e `npm run cf:deploy`.
Não cadastre `APP_URL` como segredo (o wrangler recusa variável e segredo com o
mesmo nome). Para testar num endereço diferente sem editar o arquivo:
`set APP_URL=https://...` antes do `cf:build` (Windows/cmd).

Variáveis `NEXT_PUBLIC_*` e `GOOGLE_SITE_VERIFICATION` entram no build: ponha
num arquivo `.env.production.local` na pasta do projeto (não vai para o Git).
Não deixe `APP_URL` nem segredos nele.

## Comandos

- `npm run cf:setup`: cria o KV do cache (se faltar) e grava o id no `wrangler.jsonc`.
- `npm run cf:build`: gera `.open-next/` (lê o APP_URL do wrangler.jsonc).
- `npm run cf:deploy`: publica o build atual. Não mexe no banco.
- `npm run db:migrate`: aplica migrações novas (precisa de `DATABASE_URL` no
  ambiente). Enquanto a Vercel estiver no ar, o build dela já faz isso.
- `npm run cf:preview`: build + Worker local (porta 8787), com `.dev.vars`.
- `npm run ext:build`: extensão apontando para o domínio, em `extension-dist/`.

## Passo a passo no PC (Windows, cmd)

Pré-requisitos: domínio comprado e com DNS na Cloudflare (no Registro.br, troque
os servidores DNS pelos dois que a Cloudflare mostrar ao adicionar o site).
Se o domínio não for `platinador.com.br`, troque `vars.APP_URL` no `wrangler.jsonc`.

(Se a pasta ainda for `C:\Windows\System32\platinador`, use ela no `cd`; a
primeira linha `git checkout` desfaz só a edição antiga do `wrangler.jsonc`.)

```bat
cd C:\projetos\platinador
git checkout -- wrangler.jsonc
git fetch origin
git checkout claude/project-thread-dwy1ac
git pull
npm install
npx wrangler login
```

Só na primeira vez (o D1 já existe; o KV não). Este comando cria o KV do cache
e grava o id no `wrangler.jsonc` sozinho (pode rodar de novo, ele reaproveita):

```bat
npm run cf:setup
```

Segredos (STEAM_API_KEY, DATABASE_URL e SESSION_SECRET já foram cadastrados em
15/12; repetir só se mudaram). `CRON_SECRET` pode ser o mesmo da Vercel:

```bat
npx wrangler secret put CRON_SECRET
npx wrangler secret delete APP_URL
```

(o `delete` só é preciso se você cadastrou APP_URL como segredo antes; se der
erro dizendo que não existe, siga). Discord, se for ligar: `DISCORD_PUBLIC_KEY`,
`DISCORD_APP_ID`, `DISCORD_BOT_TOKEN`, `DISCORD_WEBHOOK_URL`.

Build e deploy (todo deploy é assim):

```bat
npm run cf:build
npm run cf:deploy
```

Ligar o domínio: painel da Cloudflare > Workers & Pages > platinador > Settings >
Domains & Routes > Add > Custom domain > `platinador.com.br` (e outro para
`www.platinador.com.br`, se quiser). Depois:

1. Abrir o site no domínio e testar o login Steam.
2. Discord (se ligado): no Developer Portal, trocar a Interactions Endpoint URL
   para `https://platinador.com.br/api/discord/interactions`.
3. Search Console e AdSense: cadastrar o domínio novo.
4. Extensão: `npm run ext:build` e publicar a pasta `extension-dist/`.
5. Com tudo ok, a Vercel pode sair (ou ficar redirecionando).

## Build sem `.env.local`

O `cf:build` funciona sem variáveis locais. O log mostra erros
"Variáveis de ambiente inválidas" vindos de `getPublishedGames`: são
esperados (o mesmo acontece no CI). Nesse caso as páginas de jogo e as listas
não vêm prontas do build; são geradas na primeira visita e ficam em cache.

## Tamanho do Worker

16/12/2026, com tudo da main (OG images, Discord, API, ofertas, ranking):
**2,69 MB com gzip** (11,6 MB sem compressão; limite do Free: 3 MB). Antes de
tirar o Sentry do servidor dava 3,19 MB e o deploy seria recusado. O build da
Cloudflare (`CF_BUILD=1`) troca `src/lib/observability/sentry-server.ts` por
uma versão vazia; o maior item restante é o `resvg.wasm` das imagens de
compartilhamento (~520 KB gzip). Para medir: `npx wrangler deploy --dry-run --outdir out`.

## Medições (14/12/2026, local com wrangler dev)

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
