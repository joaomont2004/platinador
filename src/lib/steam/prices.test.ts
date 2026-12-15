import { describe, expect, it } from "vitest";
import { parseSteamPrices } from "./prices";

const po = {
  currency: "BRL",
  initial: 10000,
  final: 5000,
  discount_percent: 50,
  final_formatted: "R$ 50,00",
  initial_formatted: "R$ 100,00",
};

describe("parseSteamPrices", () => {
  it("lê preço com desconto", () => {
    const m = parseSteamPrices({
      "10": { success: true, data: { price_overview: po } },
    });
    expect(m.get(10)).toEqual({
      finalCents: 5000,
      initialCents: 10000,
      discountPercent: 50,
      finalFormatted: "R$ 50,00",
      initialFormatted: "R$ 100,00",
      currency: "BRL",
    });
  });

  it("ignora sem sucesso, data vazio, preço inválido e ids ruins", () => {
    const m = parseSteamPrices({
      "1": { success: false },
      "2": { success: true, data: [] },
      "3": { success: true, data: { price_overview: { final: "x" } } },
      abc: { success: true, data: { price_overview: po } },
      "4": null,
    });
    expect(m.size).toBe(0);
  });

  it("tolera entrada que não é objeto", () => {
    expect(parseSteamPrices(null).size).toBe(0);
    expect(parseSteamPrices([]).size).toBe(0);
  });
});
