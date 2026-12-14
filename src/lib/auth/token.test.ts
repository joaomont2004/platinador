import { describe, expect, it } from "vitest";
import {
  hashToken,
  newSessionToken,
  signToken,
  verifySignedToken,
} from "./token";

const SECRET = "s".repeat(64);

describe("token de sessão", () => {
  it("gera tokens diferentes a cada chamada", () => {
    expect(newSessionToken()).not.toBe(newSessionToken());
  });

  it("verifica a assinatura e devolve o token", () => {
    const t = newSessionToken();
    expect(verifySignedToken(signToken(t, SECRET), SECRET)).toBe(t);
  });

  it("rejeita cookie adulterado, com outro segredo ou vazio", () => {
    const t = newSessionToken();
    const signed = signToken(t, SECRET);
    expect(verifySignedToken(`x${signed}`, SECRET)).toBeNull();
    expect(verifySignedToken(signed.slice(0, -2) + "AA", SECRET)).toBeNull();
    expect(verifySignedToken(signed, "o".repeat(64))).toBeNull();
    expect(verifySignedToken(t, SECRET)).toBeNull();
    expect(verifySignedToken(undefined, SECRET)).toBeNull();
  });

  it("guarda só o hash no banco", () => {
    const t = newSessionToken();
    expect(hashToken(t)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(t)).not.toContain(t);
  });
});
