import { describe, expect, it } from "vitest";
import {
  achievementSlugs,
  hasAchievementPage,
  plainText,
} from "./achievement-pages";
import { lostPlatinum, isNewAchievement } from "./platinum-drop";
import { similarGames } from "./similar";
import { achievementsInStep, missablesInStep } from "./step-missables";

describe("achievement pages", () => {
  it("só cria página com dica de verdade no idioma", () => {
    const long = "x".repeat(170);
    expect(hasAchievementPage({ tipPt: long, tipEn: null }, "pt")).toBe(true);
    expect(hasAchievementPage({ tipPt: long, tipEn: null }, "en")).toBe(false);
    expect(hasAchievementPage({ tipPt: "curta", tipEn: null }, "pt")).toBe(
      false,
    );
    const mid = "y".repeat(80);
    expect(hasAchievementPage({ tipPt: mid, tipEn: null }, "pt", 3)).toBe(true);
    expect(hasAchievementPage({ tipPt: mid, tipEn: null }, "pt", 2)).toBe(
      false,
    );
  });

  it("gera slugs únicos e estáveis", () => {
    const m = achievementSlugs([
      { id: 2, nameEn: "Lord of Cinder", apiName: "A" },
      { id: 1, nameEn: "Lord of Cinder", apiName: "B" },
      { id: 3, nameEn: "™", apiName: "SECRET_ONE" },
    ]);
    expect(m.get(1)).toBe("lord-of-cinder");
    expect(m.get(2)).toBe("lord-of-cinder-2");
    expect(m.get(3)).toBe("secret-one");
  });

  it("tira markdown da descrição", () => {
    expect(plainText("Use o **Dream Nail** em [Zote](https://x)")).toBe(
      "Use o Dream Nail em Zote",
    );
    expect(plainText("palavra ".repeat(40)).length).toBeLessThanOrEqual(155);
  });
});

describe("step missables", () => {
  const ach = [
    { id: 1, nameEn: "Neglect", namePt: null, missable: true },
    { id: 2, nameEn: "Rivalry", namePt: null, missable: false },
    {
      id: 3,
      nameEn: "The End of Fire",
      namePt: "O Fim do Fogo",
      missable: true,
    },
  ];
  it("acha perdíveis em negrito, pelo nome em PT ou EN", () => {
    const body = "Faça **Neglect** x **Rivalry**. Depois **O Fim do Fogo**.";
    expect(missablesInStep(body, ach).map((a) => a.id)).toEqual([1, 3]);
    expect(achievementsInStep(body, ach).map((a) => a.id)).toEqual([1, 2, 3]);
  });
  it("ignora nome sem negrito", () => {
    expect(missablesInStep("Neglect o Zote", ach)).toEqual([]);
  });
});

describe("platinum drop", () => {
  it("cai quando tinha todas as antigas e faltam novas", () => {
    expect(lostPlatinum([1, 2, 3, 4], [4], new Set([1, 2, 3]))).toEqual([4]);
    expect(lostPlatinum([1, 2, 3, 4], [4], new Set([1, 2]))).toEqual([]);
    expect(lostPlatinum([1, 2, 3, 4], [4], new Set([1, 2, 3, 4]))).toEqual([]);
    expect(lostPlatinum([1, 2], [], new Set([1]))).toEqual([]);
  });
  it("considera nova só a conquista criada depois da importação", () => {
    const g = new Date("2026-12-14T10:00:00Z");
    expect(isNewAchievement(new Date("2026-12-14T10:00:05Z"), g)).toBe(false);
    expect(isNewAchievement(new Date("2026-12-20T10:00:00Z"), g)).toBe(true);
  });
});

describe("similar games", () => {
  it("prefere gênero em comum e dificuldade parecida", () => {
    const t = { appId: 1, genres: ["1", "3"], difficulty: 8, hours: 60 };
    const all = [
      t,
      { appId: 2, genres: ["3"], difficulty: 8, hours: 50 },
      { appId: 3, genres: ["23"], difficulty: 2, hours: 5 },
      { appId: 4, genres: ["1", "3"], difficulty: 8, hours: 70 },
      { appId: 5, genres: [], difficulty: null, hours: null },
    ];
    expect(similarGames(t, all).map((g) => g.appId)).toEqual([4, 2]);
  });
});
