import { describe, expect, it } from "vitest";
import { parseSuggestion } from "./input";

const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

describe("parseSuggestion", () => {
  it("aceita sugestão válida sem conquista", () => {
    const r = parseSuggestion(
      form({
        appId: "374320",
        lang: "pt",
        body: "A dica do anel está errada.",
      }),
    );
    expect(r.success && r.data).toEqual({
      appId: 374320,
      lang: "pt",
      achievementId: null,
      body: "A dica do anel está errada.",
    });
  });

  it("aceita conquista citada", () => {
    const r = parseSuggestion(
      form({
        appId: "1",
        lang: "en",
        achievementId: "42",
        body: "Wrong boss name here.",
      }),
    );
    expect(r.success && r.data.achievementId).toBe(42);
  });

  it("recusa texto curto, longo ou com link", () => {
    for (const body of [
      "curto",
      "x".repeat(2001),
      "veja https://exemplo.com",
    ]) {
      expect(
        parseSuggestion(form({ appId: "1", lang: "pt", body })).success,
      ).toBe(false);
    }
  });

  it("recusa idioma desconhecido", () => {
    expect(
      parseSuggestion(form({ appId: "1", lang: "es", body: "texto ok aqui" }))
        .success,
    ).toBe(false);
  });
});
