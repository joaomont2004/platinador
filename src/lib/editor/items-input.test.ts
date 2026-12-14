import { describe, expect, it } from "vitest";
import { parseCsv, parseItemsInput } from "./items-input";

describe("importador de itens", () => {
  it("lê JSON (array ou {items})", () => {
    const r = parseItemsInput(
      '[{"namePt":"Máscara","nameEn":"Mask","missable":true,"achievement":"A1"}]',
    );
    expect(r).toEqual({
      ok: true,
      items: [
        expect.objectContaining({
          namePt: "Máscara",
          missable: true,
          achievement: "A1",
        }),
      ],
    });
    expect(parseItemsInput('{"items":[{"namePt":"a","nameEn":"b"}]}').ok).toBe(
      true,
    );
  });

  it("lê CSV com aspas, vírgula/ponto e vírgula e booleanos em PT", () => {
    const csv =
      'namePt;nameEn;missable;locationPt\n"Item, um";Item one;sim;"Lugar ""x"""\nDois;Two;;';
    const rows = parseCsv(csv);
    expect(rows[0]).toMatchObject({
      namePt: "Item, um",
      locationPt: 'Lugar "x"',
    });
    const r = parseItemsInput(csv);
    expect(r.ok && r.items.map((i) => i.missable)).toEqual([true, false]);
  });

  it("aponta a linha com erro", () => {
    const r = parseItemsInput('[{"namePt":"ok","nameEn":"ok"},{"namePt":""}]');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[0]).toMatch(/^Linha 2/);
  });

  it("JSON quebrado e vazio", () => {
    expect(parseItemsInput("[{").ok).toBe(false);
    expect(parseItemsInput("  ").ok).toBe(false);
  });
});
