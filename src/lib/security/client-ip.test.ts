import { describe, expect, it } from "vitest";
import { clientIp } from "./client-ip";

describe("clientIp", () => {
  it("prefere x-real-ip", () => {
    const h = new Headers({
      "x-real-ip": "1.1.1.1",
      "x-forwarded-for": "2.2.2.2",
    });
    expect(clientIp(h)).toBe("1.1.1.1");
  });
  it("usa o primeiro de x-forwarded-for", () => {
    expect(
      clientIp(new Headers({ "x-forwarded-for": "3.3.3.3, 4.4.4.4" })),
    ).toBe("3.3.3.3");
  });
  it("cai para unknown", () => {
    expect(clientIp(new Headers())).toBe("unknown");
  });
  it("na Cloudflare prefere cf-connecting-ip", () => {
    const h = new Headers({
      "cf-connecting-ip": "5.5.5.5",
      "x-real-ip": "1.1.1.1",
    });
    expect(clientIp(h, false)).toBe("5.5.5.5");
  });
  it("na Vercel ignora cf-connecting-ip (poderia ser forjado)", () => {
    const h = new Headers({
      "cf-connecting-ip": "5.5.5.5",
      "x-real-ip": "1.1.1.1",
    });
    expect(clientIp(h, true)).toBe("1.1.1.1");
  });
});
