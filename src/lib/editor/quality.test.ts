import { describe, expect, it } from "vitest";
import { canPublish, qualityChecks } from "./quality";

const full = {
  difficulty: 5,
  hours: 20,
  playthroughs: 1,
  summaryPt: "a",
  summaryEn: "b",
  steps: 2,
  sources: 1,
  achievements: [{ tipPt: "x", tipEn: "y" }],
};

describe("qualidade antes de publicar", () => {
  it("guia completo pode publicar", () => {
    expect(canPublish(qualityChecks(full))).toBe(true);
  });
  it("conquista sem explicação bloqueia e mostra quantas faltam", () => {
    const checks = qualityChecks({
      ...full,
      achievements: [...full.achievements, { tipPt: " ", tipEn: "y" }],
    });
    expect(canPublish(checks)).toBe(false);
    expect(checks.find((c) => !c.ok)?.detail).toBe("faltam 1");
  });
  it("sem fontes bloqueia", () => {
    expect(canPublish(qualityChecks({ ...full, sources: 0 }))).toBe(false);
  });
  it("resumo vazio bloqueia", () => {
    expect(canPublish(qualityChecks({ ...full, hours: null }))).toBe(false);
  });
});
