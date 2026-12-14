import { describe, expect, it } from "vitest";
import { hasLocale, pickLocale } from "./config";

describe("i18n", () => {
  it("reconhece só pt e en", () => {
    expect(hasLocale("pt")).toBe(true);
    expect(hasLocale("en")).toBe(true);
    expect(hasLocale("es")).toBe(false);
  });

  it.each([
    [null, "pt"],
    ["pt-BR,pt;q=0.9,en;q=0.8", "pt"],
    ["en-US,en;q=0.9", "en"],
    ["de-DE,en;q=0.5", "en"],
    ["fr-FR", "pt"],
    ["en;q=0.4,pt;q=0.8", "pt"],
  ])("Accept-Language %s → %s", (header, expected) => {
    expect(pickLocale(header)).toBe(expected);
  });
});
