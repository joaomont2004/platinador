import { describe, expect, it } from "vitest";
import { parseGoogleVerification } from "./verification";

describe("parseGoogleVerification", () => {
  it("vazio não gera nada", () => {
    expect(parseGoogleVerification(undefined)).toEqual({
      tokens: [],
      files: [],
    });
    expect(parseGoogleVerification("  ")).toEqual({ tokens: [], files: [] });
  });

  it("aceita só o código da tag", () => {
    expect(parseGoogleVerification("abcDEF123_-xyz0987").tokens).toEqual([
      "abcDEF123_-xyz0987",
    ]);
  });

  it("aceita a tag <meta> inteira", () => {
    const tag =
      '<meta name="google-site-verification" content="Tok3n_abc-1234567" />';
    expect(parseGoogleVerification(tag)).toEqual({
      tokens: ["Tok3n_abc-1234567"],
      files: [],
    });
  });

  it("aceita nome de arquivo e mistura", () => {
    expect(
      parseGoogleVerification("google1a2b3c4d5e6f7a8b.html, Tok3n_abc-1234567"),
    ).toEqual({
      tokens: ["Tok3n_abc-1234567"],
      files: ["google1a2b3c4d5e6f7a8b.html"],
    });
  });

  it("ignora lixo", () => {
    expect(parseGoogleVerification("x <script>")).toEqual({
      tokens: [],
      files: [],
    });
  });
});
