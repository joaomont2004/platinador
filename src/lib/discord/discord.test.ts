import { generateKeyPairSync, sign } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  detectNewPlatinums,
  findGame,
  guideMessage,
  platinumAnnouncement,
  profileMessage,
} from "./format";
import { verifyDiscordSignature } from "./verify";

describe("verifyDiscordSignature", () => {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const der = publicKey.export({ format: "der", type: "spki" });
  const publicKeyHex = der.subarray(der.length - 32).toString("hex");
  const timestamp = "1700000000";
  const body = '{"type":1}';
  const sig = sign(null, Buffer.from(timestamp + body), privateKey).toString(
    "hex",
  );

  it("aceita assinatura válida", () => {
    expect(
      verifyDiscordSignature({
        publicKeyHex,
        signatureHex: sig,
        timestamp,
        body,
      }),
    ).toBe(true);
  });
  it("rejeita corpo alterado, ausência e lixo", () => {
    const base = { publicKeyHex, signatureHex: sig, timestamp, body };
    expect(verifyDiscordSignature({ ...base, body: '{"type":2}' })).toBe(false);
    expect(verifyDiscordSignature({ ...base, signatureHex: null })).toBe(false);
    expect(verifyDiscordSignature({ ...base, timestamp: null })).toBe(false);
    expect(verifyDiscordSignature({ ...base, signatureHex: "zz" })).toBe(false);
  });
});

describe("findGame", () => {
  const list = [
    { namePt: "Cuidado Hollow", nameEn: "Hollow Care" },
    { namePt: "Hollow Knight", nameEn: "Hollow Knight" },
    { namePt: null, nameEn: "Céleste" },
  ];
  it("prefere começa-com a contém", () => {
    expect(findGame(list, "hollow")?.nameEn).toBe("Hollow Care");
    expect(findGame(list, "knight")?.nameEn).toBe("Hollow Knight");
  });
  it("ignora acento e caixa", () => {
    expect(findGame(list, "CELESTE")?.nameEn).toBe("Céleste");
  });
  it("sem match ou vazio", () => {
    expect(findGame(list, "zelda")).toBeNull();
    expect(findGame(list, "  ")).toBeNull();
  });
});

describe("mensagens", () => {
  it("guia com e sem dados", () => {
    expect(
      guideMessage({ name: "X", url: "u", difficulty: 4, hours: 10 }),
    ).toContain("dificuldade 4/10, ~10h");
    expect(
      guideMessage({ name: "X", url: "u", difficulty: null, hours: null }),
    ).not.toContain("(");
  });
  it("perfil e anúncio", () => {
    expect(profileMessage({ name: "A", platinums: 1, url: "u" })).toContain(
      "1 platina.",
    );
    expect(profileMessage({ name: "A", platinums: 2, url: "u" })).toContain(
      "2 platinas",
    );
    expect(
      platinumAnnouncement({ userName: "A", gameName: "G", profileUrl: "u" }),
    ).toBe("🏆 **A** platinou **G**!\nu");
  });
});

describe("detectNewPlatinums", () => {
  const m = (e: [number, number | null, number | null][]) =>
    new Map(e.map(([id, unlocked, total]) => [id, { unlocked, total }]));
  it("só conta jogo já consultado antes e que não era platina", () => {
    const old = m([
      [1, 9, 10],
      [2, 10, 10],
      [3, null, null],
    ]);
    const next = m([
      [1, 10, 10],
      [2, 10, 10],
      [3, 5, 5],
      [4, 5, 5],
    ]);
    expect(detectNewPlatinums(old, next)).toEqual([1]);
  });
  it("limita a 3", () => {
    const old = m(
      [1, 2, 3, 4, 5].map((i) => [i, 0, 5] as [number, number, number]),
    );
    const next = m(
      [1, 2, 3, 4, 5].map((i) => [i, 5, 5] as [number, number, number]),
    );
    expect(detectNewPlatinums(old, next)).toHaveLength(3);
  });
});
