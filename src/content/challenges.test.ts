import { describe, expect, it } from "vitest";
import { challengeFor, isOnTime, monthKey, monthRange } from "./challenges";

const g = (appId: number, hours: number | null, slug = `g${appId}`) => ({
  appId,
  slug,
  hours,
});

describe("monthKey", () => {
  it("usa o fuso de São Paulo", () => {
    expect(monthKey(new Date("2027-02-01T02:00:00Z"))).toBe("2027-01");
    expect(monthKey(new Date("2027-02-01T03:00:00Z"))).toBe("2027-02");
  });
});

describe("monthRange", () => {
  it("atravessa o ano", () => {
    expect(monthRange("2026-11", "2027-02")).toEqual([
      "2026-11",
      "2026-12",
      "2027-01",
      "2027-02",
    ]);
    expect(monthRange("2027-02", "2027-01")).toEqual([]);
  });
});

describe("challengeFor", () => {
  const list = [g(30, 20), g(10, 100), g(20, 40), g(40, null)];
  it("automático é determinístico e ignora jogos longos", () => {
    // pool = appId 20, 30; (2026*12+12) % 2 = 0 -> 20
    expect(challengeFor("2026-12", list, {})?.appId).toBe(20);
    expect(challengeFor("2027-01", list, {})?.appId).toBe(30);
    expect(challengeFor("2026-12", list, {})).toBe(
      challengeFor("2026-12", [...list].reverse(), {}),
    );
  });
  it("usa todos se nenhum for curto", () => {
    expect(challengeFor("2026-12", [g(2, 90), g(1, 80)], {})?.appId).toBe(1);
  });
  it("escolha manual vence; despublicado cai no automático", () => {
    expect(challengeFor("2027-01", list, { "2027-01": "g10" })?.appId).toBe(10);
    expect(challengeFor("2027-01", list, { "2027-01": "nao" })?.appId).toBe(30);
  });
  it("sem jogos retorna null", () => {
    expect(challengeFor("2027-01", [], {})).toBeNull();
  });
});

describe("isOnTime", () => {
  it("compara o mês no fuso", () => {
    expect(isOnTime(new Date("2027-01-31T23:00:00-03:00"), "2027-01")).toBe(
      true,
    );
    expect(isOnTime(new Date("2027-02-01T01:00:00-03:00"), "2027-01")).toBe(
      false,
    );
    expect(isOnTime(null, "2027-01")).toBe(false);
  });
});
