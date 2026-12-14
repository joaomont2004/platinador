import { describe, expect, it, vi } from "vitest";
import {
  createSteamClient,
  PrivateProfileError,
  SteamHttpError,
} from "./client";

const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), { status, headers });

function setup(responses: (Response | Error)[]) {
  const fetchMock = vi.fn<typeof fetch>(async () => {
    const next = responses.shift();
    if (!next) throw new Error("sem resposta");
    if (next instanceof Error) throw next;
    return next;
  });
  const sleeps: number[] = [];
  const onApiCall = vi.fn();
  const client = createSteamClient({
    apiKey: "KEY",
    fetch: fetchMock,
    onApiCall,
    sleep: async (ms) => void sleeps.push(ms),
    baseDelayMs: 100,
    retries: 2,
  });
  return { client, fetchMock, sleeps, onApiCall };
}

const schema = {
  game: {
    availableGameStats: {
      achievements: [{ name: "A", displayName: "Alpha", hidden: 0 }],
    },
  },
};

describe("cliente Steam", () => {
  it("manda a key e conta a chamada", async () => {
    const { client, fetchMock, onApiCall } = setup([json(schema)]);
    const list = await client.getSchemaForGame(10, "brazilian");
    expect(list).toHaveLength(1);
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.searchParams.get("key")).toBe("KEY");
    expect(url.searchParams.get("l")).toBe("brazilian");
    expect(onApiCall).toHaveBeenCalledTimes(1);
  });

  it("refaz após 429 respeitando Retry-After", async () => {
    const { client, sleeps, onApiCall } = setup([
      json({}, 429, { "Retry-After": "2" }),
      json(schema),
    ]);
    await client.getSchemaForGame(10, "english");
    expect(sleeps).toEqual([2000]);
    expect(onApiCall).toHaveBeenCalledTimes(2);
  });

  it("faz backoff exponencial em 5xx e erro de rede, e desiste no limite", async () => {
    const { client, sleeps } = setup([
      json({}, 502),
      new Error("ECONNRESET"),
      json({}, 503),
    ]);
    await expect(client.getSchemaForGame(10, "english")).rejects.toThrow(
      SteamHttpError,
    );
    expect(sleeps).toHaveLength(2);
    expect(sleeps[1]).toBeGreaterThan(sleeps[0]);
  });

  it("não refaz erro 4xx comum", async () => {
    const { client, fetchMock } = setup([json({}, 400)]);
    await expect(client.getSchemaForGame(10, "english")).rejects.toThrow(
      /HTTP 400/,
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("schema vazio vira lista vazia", async () => {
    const { client } = setup([json({ game: {} })]);
    await expect(client.getSchemaForGame(10, "english")).resolves.toEqual([]);
  });

  it("% globais: 403 = jogo sem conquistas", async () => {
    const { client } = setup([json({}, 403)]);
    expect((await client.getGlobalPercentages(10)).size).toBe(0);
  });

  it("loja: success=false = removido; não conta no limite da Web API", async () => {
    const { client, onApiCall } = setup([json({ "10": { success: false } })]);
    await expect(client.getAppDetails(10, "english")).resolves.toBeNull();
    expect(onApiCall).not.toHaveBeenCalled();
  });

  it("biblioteca privada (response vazio) vira PrivateProfileError", async () => {
    const { client } = setup([json({ response: {} })]);
    await expect(client.getOwnedGames("1")).rejects.toThrow(
      PrivateProfileError,
    );
  });

  it("biblioteca pública mapeia jogos", async () => {
    const { client } = setup([
      json({
        response: {
          game_count: 1,
          games: [{ appid: 10, name: "X", playtime_forever: 90 }],
        },
      }),
    ]);
    await expect(client.getOwnedGames("1")).resolves.toEqual([
      { appId: 10, name: "X", playtimeMinutes: 90, iconHash: null },
    ]);
  });

  it("conquistas do jogador: 403 = privado, 400 = sem stats", async () => {
    await expect(
      setup([json({}, 403)]).client.getPlayerAchievements("1", 10),
    ).rejects.toThrow(PrivateProfileError);
    await expect(
      setup([json({}, 400)]).client.getPlayerAchievements("1", 10),
    ).resolves.toBeNull();
  });

  it("conquistas do jogador: só achieved=1 têm data", async () => {
    const { client } = setup([
      json({
        playerstats: {
          success: true,
          achievements: [
            { apiname: "A", achieved: 1, unlocktime: 1700000000 },
            { apiname: "B", achieved: 0, unlocktime: 0 },
          ],
        },
      }),
    ]);
    const list = await client.getPlayerAchievements("1", 10);
    expect(list?.[0].unlockedAt?.toISOString()).toBe(
      "2023-11-14T22:13:20.000Z",
    );
    expect(list?.[1].unlockedAt).toBeNull();
  });
});
