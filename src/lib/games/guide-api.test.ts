import { describe, expect, it } from "vitest";
import { buildGuideResponse, parseAppId } from "./guide-api";

const game = {
  appId: 620,
  slug: "portal-2",
  namePt: "Portal 2",
  nameEn: "Portal 2",
  difficulty: 3,
  hours: 12,
  achievementCount: 51,
};

describe("parseAppId", () => {
  it("aceita inteiros positivos", () => {
    expect(parseAppId("620")).toBe(620);
  });
  it("rejeita o resto", () => {
    for (const v of ["0", "-1", "1.5", "abc", "", "1e3", " 5"]) {
      expect(parseAppId(v)).toBeNull();
    }
  });
});

describe("buildGuideResponse", () => {
  it("retorna found:false sem jogo", () => {
    expect(buildGuideResponse(undefined, "https://x.test")).toEqual({
      found: false,
    });
  });
  it("monta URLs absolutas por idioma", () => {
    const r = buildGuideResponse(game, "https://x.test");
    expect(r).toMatchObject({
      found: true,
      slug: "portal-2",
      urls: {
        pt: "https://x.test/pt/jogo/portal-2",
        en: "https://x.test/en/jogo/portal-2",
      },
    });
  });
});
