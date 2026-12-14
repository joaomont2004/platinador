import { describe, expect, it } from "vitest";
import { handleImport, handleToggle, type ProgressDeps } from "./handlers";

/** Banco em memória: Map<userId, Set<itemId>>. */
function setup(sessionUser: string | null, opts: Partial<ProgressDeps> = {}) {
  const store = new Map<string, Set<number>>();
  const existing = new Set([1, 2, 3]);
  const deps: ProgressDeps = {
    getSession: async () =>
      sessionUser
        ? { userId: sessionUser, sessionId: `s-${sessionUser}` }
        : null,
    checkCsrf: (h) => h.get("x-csrf-token") === "ok",
    rateLimit: async () => true,
    itemExists: async (ids) => ids.filter((i) => existing.has(i)),
    setChecked: async (userId, itemId, checked) => {
      const set = store.get(userId) ?? new Set<number>();
      if (checked) set.add(itemId);
      else set.delete(itemId);
      store.set(userId, set);
    },
    checkMany: async (userId, ids) => {
      const set = store.get(userId) ?? new Set<number>();
      const before = set.size;
      ids.forEach((i) => set.add(i));
      store.set(userId, set);
      return set.size - before;
    },
    ...opts,
  };
  return { deps, store };
}

const req = (body: unknown, csrf = "ok") =>
  new Request("https://platinador.com/api/progress", {
    method: "POST",
    headers: { "content-type": "application/json", "x-csrf-token": csrf },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

describe("progresso", () => {
  it("marca e desmarca para o usuário da sessão", async () => {
    const { deps, store } = setup("ana");
    expect(
      (await handleToggle(req({ itemId: 1, checked: true }), deps)).status,
    ).toBe(200);
    expect([...store.get("ana")!]).toEqual([1]);
    await handleToggle(req({ itemId: 1, checked: false }), deps);
    expect(store.get("ana")!.size).toBe(0);
  });

  it("dois usuários não veem nem alteram o progresso um do outro", async () => {
    const shared = new Map<string, Set<number>>();
    const a = setup("ana");
    const b = setup("bia");
    // mesmo "banco" para os dois
    for (const s of [a, b]) {
      s.deps.setChecked = async (userId, itemId, checked) => {
        const set = shared.get(userId) ?? new Set<number>();
        if (checked) set.add(itemId);
        else set.delete(itemId);
        shared.set(userId, set);
      };
    }
    await handleToggle(req({ itemId: 1, checked: true }), a.deps);
    await handleToggle(req({ itemId: 2, checked: true }), b.deps);
    await handleToggle(req({ itemId: 1, checked: false }), b.deps);
    expect([...shared.get("ana")!]).toEqual([1]);
    expect([...shared.get("bia")!]).toEqual([2]);
  });

  it("rejeita userId no corpo (não dá para mirar outro usuário)", async () => {
    const { deps, store } = setup("ana");
    const res = await handleToggle(
      req({ itemId: 1, checked: true, userId: "bia" }),
      deps,
    );
    expect(res.status).toBe(400);
    expect(store.size).toBe(0);
  });

  it("exige sessão, CSRF e respeita rate limit", async () => {
    expect(
      (await handleToggle(req({ itemId: 1, checked: true }), setup(null).deps))
        .status,
    ).toBe(401);
    expect(
      (
        await handleToggle(
          req({ itemId: 1, checked: true }, "x"),
          setup("ana").deps,
        )
      ).status,
    ).toBe(403);
    const limited = setup("ana", { rateLimit: async () => false });
    expect(
      (await handleToggle(req({ itemId: 1, checked: true }), limited.deps))
        .status,
    ).toBe(429);
  });

  it("valida corpo e item inexistente", async () => {
    const { deps } = setup("ana");
    expect((await handleToggle(req("{"), deps)).status).toBe(400);
    expect(
      (await handleToggle(req({ itemId: "1", checked: true }), deps)).status,
    ).toBe(400);
    expect(
      (await handleToggle(req({ itemId: 99, checked: true }), deps)).status,
    ).toBe(404);
  });

  it("importa só itens existentes, sem duplicar", async () => {
    const { deps, store } = setup("ana");
    const res = await handleImport(req({ itemIds: [1, 2, 2, 99] }), deps);
    expect(await res.json()).toEqual({ ok: true, imported: 2 });
    expect([...store.get("ana")!].sort()).toEqual([1, 2]);
  });
});
