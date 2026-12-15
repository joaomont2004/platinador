import { describe, expect, it } from "vitest";
import { easiestLocked, formatPercent, rarestPercent } from "./stats";

describe("rarestPercent", () => {
  it("pega a menor % ignorando nulos", () => {
    expect(
      rarestPercent([
        { globalPercent: 40 },
        { globalPercent: null },
        { globalPercent: 2.5 },
      ]),
    ).toBe(2.5);
  });
  it("null sem dados", () => {
    expect(rarestPercent([{ globalPercent: null }])).toBeNull();
    expect(rarestPercent([])).toBeNull();
  });
});

describe("formatPercent", () => {
  it("formata por idioma", () => {
    expect(formatPercent(2.14, "pt")).toBe("2,1%");
    expect(formatPercent(2.14, "en")).toBe("2.1%");
    expect(formatPercent(37.4, "pt")).toBe("37,4%");
    expect(formatPercent(0.04, "pt")).toBe("<0,1%");
  });
});

describe("easiestLocked", () => {
  it("ordena as que faltam pela % global", () => {
    const list = [
      { id: 1, globalPercent: 90 },
      { id: 2, globalPercent: 10 },
      { id: 3, globalPercent: null },
      { id: 4, globalPercent: 50 },
    ];
    expect(easiestLocked(list, new Set([1]), 2).map((a) => a.id)).toEqual([
      4, 2,
    ]);
    expect(easiestLocked(list, new Set([1, 2, 4]), 5).map((a) => a.id)).toEqual(
      [3],
    );
  });
});
