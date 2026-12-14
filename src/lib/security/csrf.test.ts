import { describe, expect, it } from "vitest";
import { checkCsrf, csrfTokenFor } from "./csrf";

const opts = {
  sessionId: "abc",
  secret: "s".repeat(40),
  allowedOrigin: "https://platinador.com",
};
const token = csrfTokenFor("abc", opts.secret);
const h = (o: Record<string, string>) => new Headers(o);

describe("CSRF", () => {
  it("aceita mesma origem com token da sessão", () => {
    expect(
      checkCsrf(h({ origin: opts.allowedOrigin, "x-csrf-token": token }), opts),
    ).toBe(true);
    expect(
      checkCsrf(
        h({ "sec-fetch-site": "same-origin", "x-csrf-token": token }),
        opts,
      ),
    ).toBe(true);
  });
  it("rejeita outra origem, sem origem, ou token de outra sessão", () => {
    expect(
      checkCsrf(h({ origin: "https://evil.com", "x-csrf-token": token }), opts),
    ).toBe(false);
    expect(checkCsrf(h({ "x-csrf-token": token }), opts)).toBe(false);
    expect(
      checkCsrf(
        h({
          origin: opts.allowedOrigin,
          "x-csrf-token": csrfTokenFor("outra", opts.secret),
        }),
        opts,
      ),
    ).toBe(false);
    expect(checkCsrf(h({ origin: opts.allowedOrigin }), opts)).toBe(false);
  });
});
