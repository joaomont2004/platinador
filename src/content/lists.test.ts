import { describe, expect, it } from "vitest";
import { gamesForList, listBySlug, lists, listsForGame } from "./lists";

const g = (
  difficulty: number | null,
  hours: number | null,
  hasMissable = false,
  genres: string[] = [],
) => ({ difficulty, hours, hasMissable, genres });

describe("listas de platinas", () => {
  it("tem slugs únicos e textos completos nos dois idiomas", () => {
    expect(new Set(lists.map((l) => l.slug)).size).toBe(lists.length);
    for (const l of lists) {
      for (const lang of ["pt", "en"] as const) {
        const t = l.text[lang];
        expect(t.title.length, `${l.slug} ${lang}`).toBeGreaterThan(10);
        expect(t.description.length).toBeLessThanOrEqual(170);
        expect(t.intro.length).toBeGreaterThanOrEqual(3);
        expect(t.intro.join(" ").length).toBeGreaterThan(500);
        expect(t.tips.length).toBeGreaterThanOrEqual(3);
        expect(t.criteria).not.toBe("");
      }
      expect(l.text.en.intro.length).toBe(l.text.pt.intro.length);
    }
  });

  it("platinas fáceis: só dificuldade <= 3, mais fácil primeiro", () => {
    const def = listBySlug("platinas-faceis")!;
    const out = gamesForList(def, [
      g(3, 5),
      g(1, 20),
      g(4, 2),
      g(1, 3),
      g(null, 1),
    ]);
    expect(out).toEqual([g(1, 3), g(1, 20), g(3, 5)]);
  });

  it("platinas rápidas: até 10 h, mais curta primeiro", () => {
    const def = listBySlug("platinas-rapidas")!;
    const out = gamesForList(def, [g(5, 10), g(2, 11), g(9, 2)]);
    expect(out.map((x) => x.hours)).toEqual([2, 10]);
  });

  it("mais difíceis: >= 7, mais difícil primeiro", () => {
    const def = listBySlug("platinas-mais-dificeis")!;
    const out = gamesForList(def, [g(7, 20), g(9, 100), g(6, 1), g(7, 80)]);
    expect(out.map((x) => [x.difficulty, x.hours])).toEqual([
      [9, 100],
      [7, 80],
      [7, 20],
    ]);
  });

  it("liga o guia às listas em que o jogo entra", () => {
    const slugs = listsForGame(g(2, 5, false, ["23"])).map((l) => l.slug);
    expect(slugs).toEqual([
      "platinas-faceis",
      "platinas-rapidas",
      "platinas-sem-perdiveis",
      "platinas-indie",
    ]);
  });
});
