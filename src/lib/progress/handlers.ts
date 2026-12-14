/**
 * Regras dos endpoints de progresso, sem Next/banco (injetados), para testar.
 * O userId vem SEMPRE da sessão; o corpo é estrito e rejeita campos extras.
 */
import { z } from "zod";

export const toggleBody = z
  .object({ itemId: z.number().int().positive(), checked: z.boolean() })
  .strict();

export const importBody = z
  .object({
    itemIds: z.array(z.number().int().positive()).max(5000),
  })
  .strict();

export type Session = { userId: string; sessionId: string };

export type ProgressDeps = {
  getSession: () => Promise<Session | null>;
  checkCsrf: (headers: Headers, sessionId: string) => boolean;
  rateLimit: (key: string) => Promise<boolean>;
  itemExists: (itemIds: number[]) => Promise<number[]>;
  setChecked: (
    userId: string,
    itemId: number,
    checked: boolean,
  ) => Promise<void>;
  checkMany: (userId: string, itemIds: number[]) => Promise<number>;
};

const json = (body: unknown, status = 200) => Response.json(body, { status });

type Guarded =
  | { ok: false; error: Response }
  | { ok: true; session: Session; body: unknown };

async function guard(request: Request, deps: ProgressDeps): Promise<Guarded> {
  const session = await deps.getSession();
  if (!session)
    return { ok: false, error: json({ error: "unauthorized" }, 401) };
  if (!deps.checkCsrf(request.headers, session.sessionId)) {
    return { ok: false, error: json({ error: "csrf" }, 403) };
  }
  if (!(await deps.rateLimit(`progress:${session.userId}`))) {
    return { ok: false, error: json({ error: "rate_limited" }, 429) };
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { ok: false, error: json({ error: "invalid_json" }, 400) };
  }
  return { ok: true, session, body };
}

export async function handleToggle(request: Request, deps: ProgressDeps) {
  const g = await guard(request, deps);
  if (!g.ok) return g.error;
  const parsed = toggleBody.safeParse(g.body);
  if (!parsed.success) return json({ error: "invalid_body" }, 400);
  const { itemId, checked } = parsed.data;
  if ((await deps.itemExists([itemId])).length !== 1) {
    return json({ error: "not_found" }, 404);
  }
  await deps.setChecked(g.session.userId, itemId, checked);
  return json({ ok: true, itemId, checked });
}

export async function handleImport(request: Request, deps: ProgressDeps) {
  const g = await guard(request, deps);
  if (!g.ok) return g.error;
  const parsed = importBody.safeParse(g.body);
  if (!parsed.success) return json({ error: "invalid_body" }, 400);
  const valid = await deps.itemExists([...new Set(parsed.data.itemIds)]);
  const imported = valid.length
    ? await deps.checkMany(g.session.userId, valid)
    : 0;
  return json({ ok: true, imported });
}
