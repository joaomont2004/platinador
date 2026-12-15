import { describe, expect, it } from "vitest";
import { isPlatinum, summarizeLibrary } from "./stats";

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
