import { describe, expect, it } from "vitest";
import { homeText, timeAgo } from "./home";

describe("timeAgo", () => {
  const now = new Date("2026-12-18T12:00:00Z");
  it("usa a unidade certa", () => {
    expect(timeAgo(new Date("2026-12-18T11:55:00Z"), "pt", now)).toBe(
      "há 5 minutos",
    );
    expect(timeAgo(new Date("2026-12-18T09:00:00Z"), "en", now)).toBe(
      "3 hours ago",
    );
    expect(timeAgo(new Date("2026-12-17T12:00:00Z"), "pt", now)).toBe("ontem");
  });
});

describe("homeText", () => {
  it("tem os mesmos exemplos nos dois idiomas", () => {
    expect(homeText("pt").guest.example.length).toBe(
      homeText("en").guest.example.length,
    );
  });
});
