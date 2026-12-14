import { describe, expect, it } from "vitest";
import { parseServerEnv } from "./env";

const valid = {
  STEAM_API_KEY: "0123456789ABCDEF0123456789ABCDEF",
  DATABASE_URL: "postgresql://u:p@host/db?sslmode=require",
};

describe("parseServerEnv", () => {
  it("aceita o mínimo e aplica defaults", () => {
    const env = parseServerEnv(valid);
    expect(env.APP_URL).toBe("http://localhost:3000");
  });

  it("trata strings vazias como ausentes", () => {
    expect(() => parseServerEnv({ ...valid, REDIS_URL: "" })).not.toThrow();
  });

  it("rejeita key inválida sem vazar o valor", () => {
    expect(() =>
      parseServerEnv({ ...valid, STEAM_API_KEY: "segredo" }),
    ).toThrow(/STEAM_API_KEY/);
    try {
      parseServerEnv({ ...valid, STEAM_API_KEY: "segredo" });
    } catch (e) {
      expect(String(e)).not.toContain("segredo");
    }
  });

  it("exige DATABASE_URL postgres", () => {
    expect(() =>
      parseServerEnv({ ...valid, DATABASE_URL: "mysql://x/y" }),
    ).toThrow();
  });
});
