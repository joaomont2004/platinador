import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["Hollow Knight", "hollow-knight"],
    ["Hollow Knight: Silksong™", "hollow-knight-silksong"],
    ["Pokémon Mystery Dungeon", "pokemon-mystery-dungeon"],
    ["Ori & the Blind Forest", "ori-and-the-blind-forest"],
    ["!!!", "jogo"],
  ])("%s → %s", (input, out) => expect(slugify(input)).toBe(out));
});
