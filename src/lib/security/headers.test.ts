import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "./headers";

describe("cabeçalhos de segurança", () => {
  it("CSP de produção bloqueia frames, objetos e eval", () => {
    const csp = contentSecurityPolicy(false);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain(
      "img-src 'self' data: blob: https://*.steamstatic.com",
    );
  });
  it("inclui HSTS, DENY e nosniff", () => {
    const keys = Object.fromEntries(
      securityHeaders(false).map((h) => [h.key, h.value]),
    );
    expect(keys["X-Frame-Options"]).toBe("DENY");
    expect(keys["X-Content-Type-Options"]).toBe("nosniff");
    expect(keys["Strict-Transport-Security"]).toMatch(/max-age=\d+/);
  });
  it("sem AdSense não libera Google; com AdSense libera só os hosts listados", () => {
    expect(contentSecurityPolicy(false)).not.toContain("googlesyndication");
    const csp = contentSecurityPolicy(false, true);
    expect(csp).toContain("https://pagead2.googlesyndication.com");
    expect(csp).toContain("frame-src https://pagead2");
    expect(csp).not.toMatch(/(^|\s)\*(\s|;|$)/); // nunca curinga "*" puro
    expect(csp).toContain("frame-ancestors 'none'");
  });
  it("GA4 só entra com analytics ligado", () => {
    expect(contentSecurityPolicy(false, false, false)).not.toContain(
      "googletagmanager",
    );
    const csp = contentSecurityPolicy(false, false, true);
    expect(csp).toContain("https://www.googletagmanager.com");
    expect(csp).toContain("frame-src 'none'");
    expect(csp).not.toContain("googlesyndication");
  });
});
