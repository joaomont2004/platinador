import { describe, expect, it } from "vitest";
import { formatPercent, rarestPercent } from "./stats";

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
