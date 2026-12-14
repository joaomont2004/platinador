# Platinador

Guias de platina para jogos da Steam: roadmaps, checklists por usuário e progresso real via Steam Web API.

## Rodando local

```bash
cp .env.example .env.local   # preencha STEAM_API_KEY e DATABASE_URL
npm install
npm run db:migrate           # aplica as migrações no banco
npm run dev                  # http://localhost:3000
```

O servidor valida as variáveis na inicialização (`src/env.ts`) e para com a lista do que falta.

## Scripts

| Script                                      | O que faz                                              |
| ------------------------------------------- | ------------------------------------------------------ |
| `npm run lint` / `typecheck` / `test`       | ESLint, TypeScript strict e Vitest (rodam no CI)       |
| `npm run format`                            | Prettier                                               |
| `npm run db:generate`                       | Gera migração a partir de `src/db/schema.ts` (Drizzle) |
| `npm run db:migrate`                        | Aplica migrações pendentes                             |
| `npm run steam:test -- [appId] [steamId64]` | Testa as chamadas da Steam e das wikis                 |

## Stack

Next.js (App Router) · TypeScript strict · Tailwind + shadcn/ui · Postgres (Neon) + Drizzle · Zod.

Segredos ficam só em variáveis de ambiente, nunca no Git.
