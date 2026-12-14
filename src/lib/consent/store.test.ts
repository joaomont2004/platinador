import { describe, expect, it } from "vitest";
import { parseConsent } from "./store";

describe("parseConsent", () => {
  it("aceita o formato v1", () => {
    expect(
      parseConsent('{"v":1,"ads":true,"analytics":false,"at":"x"}'),
    ).toEqual({
      v: 1,
      ads: true,
      analytics: false,
      at: "x",
    });
  });
  it("rejeita lixo, versão errada e tipos errados", () => {
    expect(parseConsent(null)).toBeNull();
    expect(parseConsent("{")).toBeNull();
    expect(parseConsent('{"v":2,"ads":true,"analytics":true}')).toBeNull();
    expect(parseConsent('{"v":1,"ads":"yes","analytics":true}')).toBeNull();
  });
});
