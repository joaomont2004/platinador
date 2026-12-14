import { describe, expect, it } from "vitest";
import type { AppDetails, SchemaAchievement } from "@/lib/steam/client";
import { fetchGameSnapshot, GameNotFoundError } from "./snapshot";

function fake(opts: {
  store?: AppDetails | null;
  storePt?: AppDetails | null;
  en?: SchemaAchievement[];
  pt?: SchemaAchievement[];
  percents?: [string, number][];
}) {
  return {
    getAppDetails: async (_id: number, lang: string) =>
      lang === "brazilian"
        ? (opts.storePt ?? opts.store ?? null)
        : (opts.store ?? null),
    getSchemaForGame: async (_id: number, lang: string) =>
      (lang === "brazilian" ? opts.pt : opts.en) ?? [],
    getGlobalPercentages: async () => new Map(opts.percents ?? []),
  };
}

const store = { name: "Game", header_image: "https://cdn/x.jpg" };

describe("fetchGameSnapshot", () => {
  it("junta EN, PT e % globais", async () => {
    const snap = await fetchGameSnapshot(
      1,
      fake({
        store,
        en: [
          { name: "A", displayName: "First", description: "Do it", hidden: 1 },
          { name: "B", displayName: "Second" },
        ],
        pt: [
          { name: "A", displayName: "Primeira", description: "Faça" },
          { name: "B", displayName: "Second" },
        ],
        percents: [["A", 12.5]],
      }),
    );
    expect(snap.steamStatus).toBe("ok");
    expect(snap.achievements[0]).toMatchObject({
      apiName: "A",
      namePt: "Primeira",
      descriptionPt: "Faça",
      hidden: true,
      globalPercent: 12.5,
    });
    // Sem tradução: PT fica null (a página cai no EN).
    expect(snap.achievements[1]).toMatchObject({
      namePt: null,
      globalPercent: null,
    });
  });

  it("detecta jogo sem conquistas", async () => {
    const snap = await fetchGameSnapshot(1, fake({ store }));
    expect(snap.steamStatus).toBe("no_achievements");
  });

  it("detecta schema escondido (tem % mas schema vazio)", async () => {
    const snap = await fetchGameSnapshot(
      1,
      fake({ store, percents: [["X", 1]] }),
    );
    expect(snap.steamStatus).toBe("hidden_schema");
  });

  it("jogo removido da loja usa o nome que já temos", async () => {
    const snap = await fetchGameSnapshot(
      1,
      fake({ store: null, en: [{ name: "A", displayName: "A" }] }),
      "Nome salvo",
    );
    expect(snap.steamStatus).toBe("removed_from_store");
    expect(snap.nameEn).toBe("Nome salvo");
  });

  it("app inexistente e desconhecido dá erro", async () => {
    await expect(fetchGameSnapshot(1, fake({}))).rejects.toThrow(
      GameNotFoundError,
    );
  });
});
