import { describe, expect, it } from "vitest";
import { parseServerEnv } from "./env";

const valid = {
  STEAM_API_KEY: "0123456789ABCDEF0123456789ABCDEF",
  DATABASE_URL: "postgresql://u:p@host/db?sslmode=require",
  SESSION_SECRET: "x".repeat(32),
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

  it("exige SESSION_SECRET longo", () => {
    expect(() => parseServerEnv({ ...valid, SESSION_SECRET: "curto" })).toThrow(
      /SESSION_SECRET/,
    );
  });

  it("normaliza APP_URL e usa a URL do branch na Vercel", () => {
    expect(
      parseServerEnv({ ...valid, APP_URL: "https://a.com/" }).APP_URL,
    ).toBe("https://a.com");
    expect(
      parseServerEnv({ ...valid, VERCEL_BRANCH_URL: "p-git-x.vercel.app" })
        .APP_URL,
    ).toBe("https://p-git-x.vercel.app");
  });

  it("na produção da Vercel usa o domínio de produção, não o do branch", () => {
    expect(
      parseServerEnv({
        ...valid,
        VERCEL_ENV: "production",
        VERCEL_BRANCH_URL: "p-git-main.vercel.app",
        VERCEL_PROJECT_PRODUCTION_URL: "p.vercel.app",
      }).APP_URL,
    ).toBe("https://p.vercel.app");
    expect(
      parseServerEnv({
        ...valid,
        VERCEL_ENV: "preview",
        VERCEL_BRANCH_URL: "p-git-x.vercel.app",
        VERCEL_PROJECT_PRODUCTION_URL: "p.vercel.app",
      }).APP_URL,
    ).toBe("https://p-git-x.vercel.app");
  });

  it("exige DATABASE_URL postgres", () => {
    expect(() =>
      parseServerEnv({ ...valid, DATABASE_URL: "mysql://x/y" }),
    ).toThrow();
  });
});
