import { describe, expect, it } from "vitest";
import { isPlatinum, pickNext, summarizeLibrary } from "./stats";

describe("isPlatinum", () => {
  it("só com tudo desbloqueado", () => {
    expect(isPlatinum({ unlocked: 10, total: 10 })).toBe(true);
    expect(isPlatinum({ unlocked: 9, total: 10 })).toBe(false);
    expect(isPlatinum({ unlocked: 0, total: 0 })).toBe(false);
    expect(isPlatinum({ unlocked: null, total: null })).toBe(false);
  });
});

describe("summarizeLibrary", () => {
  it("conta platinas, em andamento e média", () => {
    expect(
      summarizeLibrary([
        { unlocked: 10, total: 10 },
        { unlocked: 5, total: 10 },
        { unlocked: 0, total: 20 },
        { unlocked: null, total: null },
      ]),
    ).toEqual({ platinums: 1, inProgress: 1, avgPct: 75 });
  });
  it("biblioteca vazia", () => {
    expect(summarizeLibrary([])).toEqual({
      platinums: 0,
      inProgress: 0,
      avgPct: null,
    });
  });
});

describe("pickNext", () => {
  const g = (
    id: string,
    unlocked: number,
    total: number,
    guideSlug: string | null,
    guideHours: number | null,
  ) => ({ id, unlocked, total, guideSlug, guideHours });
  it("com guia primeiro, por horas restantes; sem guia só 75%+", () => {
    const out = pickNext([
      g("longo", 10, 100, "a", 100), // ~90 h
      g("curto", 5, 10, "b", 10), // ~5 h
      g("feito", 10, 10, "c", 10),
      g("quase", 9, 10, null, null),
      g("longe", 1, 10, null, null),
    ]);
    expect(out.map((e) => e.id)).toEqual(["curto", "longo", "quase"]);
    expect(out[0]).toMatchObject({ pct: 50, left: 5, hoursLeft: 5 });
  });
});
