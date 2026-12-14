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
});
