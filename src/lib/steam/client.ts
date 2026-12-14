/**
 * Cliente da Steam: o único lugar que fala com api.steampowered.com e com a
 * loja. Sem dependências do Next, para rodar em scripts e testes.
 *
 * - timeout por chamada
 * - retry com backoff exponencial em 429/5xx/erros de rede (respeita Retry-After)
 * - cada chamada à Web API passa pelo contador diário (limite de 100 mil)
 */
import { z } from "zod";

export const WEB_API = "https://api.steampowered.com";
const STORE_API = "https://store.steampowered.com/api";
const UA = "platinador/0.1 (+https://platinador.com)";

export type SteamLang = "english" | "brazilian";

export type SteamClientOptions = {
  apiKey: string;
  fetch?: typeof fetch;
  /** Chamado antes de cada request à Web API (contador diário). */
  onApiCall?: () => Promise<void> | void;
  timeoutMs?: number;
  retries?: number;
  /** Espera entre tentativas (injetável nos testes). */
  sleep?: (ms: number) => Promise<void>;
  baseDelayMs?: number;
};

export class SteamHttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly endpoint: string,
  ) {
    super(`Steam ${endpoint}: HTTP ${status}`);
    this.name = "SteamHttpError";
  }
}

const defaultSleep = (ms: number) =>
  new Promise<void>((r) => setTimeout(r, ms));

function retryAfterMs(res: Response): number | null {
  const v = res.headers.get("retry-after");
  if (!v) return null;
  const secs = Number(v);
  if (Number.isFinite(secs)) return Math.min(secs * 1000, 60_000);
  const at = Date.parse(v);
  return Number.isNaN(at)
    ? null
    : Math.max(0, Math.min(at - Date.now(), 60_000));
}

const isRetryable = (status: number) => status === 429 || status >= 500;

// --- Schemas das respostas -------------------------------------------------

const schemaAchievement = z.object({
  name: z.string(),
  displayName: z.string(),
  description: z.string().optional(),
  hidden: z.coerce.number().optional(),
  icon: z.string().optional(),
  icongray: z.string().optional(),
});
export type SchemaAchievement = z.infer<typeof schemaAchievement>;

const schemaResponse = z.object({
  game: z
    .object({
      gameName: z.string().optional(),
      availableGameStats: z
        .object({ achievements: z.array(schemaAchievement).optional() })
        .optional(),
    })
    .optional(),
});

const percentagesResponse = z.object({
  achievementpercentages: z.object({
    achievements: z.array(
      z.object({ name: z.string(), percent: z.coerce.number() }),
    ),
  }),
});

const appDetailsData = z.object({
  type: z.string().optional(),
  name: z.string(),
  header_image: z.string().optional(),
  achievements: z.object({ total: z.number() }).optional(),
});
export type AppDetails = z.infer<typeof appDetailsData>;

const playerSummaries = z.object({
  response: z.object({
    players: z.array(
      z.object({
        steamid: z.string(),
        personaname: z.string(),
        avatarfull: z.string().optional(),
        communityvisibilitystate: z.number().optional(),
      }),
    ),
  }),
});

// --- Cliente -----------------------------------------------------------------

export function createSteamClient(opts: SteamClientOptions) {
  const doFetch = opts.fetch ?? fetch;
  const sleep = opts.sleep ?? defaultSleep;
  const retries = opts.retries ?? 3;
  const baseDelay = opts.baseDelayMs ?? 500;
  const timeoutMs = opts.timeoutMs ?? 10_000;

  async function request(
    url: URL,
    endpoint: string,
    countsAsApiCall: boolean,
  ): Promise<Response> {
    for (let attempt = 0; ; attempt++) {
      if (countsAsApiCall) await opts.onApiCall?.();
      let res: Response | null = null;
      let networkError: unknown = null;
      try {
        res = await doFetch(url, {
          headers: { "User-Agent": UA, Accept: "application/json" },
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch (err) {
        networkError = err;
      }
      if (res && !isRetryable(res.status)) {
        if (!res.ok) throw new SteamHttpError(res.status, endpoint);
        return res;
      }
      if (attempt >= retries) {
        if (res) throw new SteamHttpError(res.status, endpoint);
        const msg =
          networkError instanceof Error ? networkError.message : "rede";
        throw new Error(`Steam ${endpoint}: ${msg}`);
      }
      const backoff = baseDelay * 2 ** attempt * (0.75 + Math.random() * 0.5);
      await sleep((res && retryAfterMs(res)) ?? backoff);
    }
  }

  async function webApi(
    path: string,
    params: Record<string, string | number>,
    withKey = true,
  ): Promise<unknown> {
    const url = new URL(`${WEB_API}/${path}`);
    if (withKey) url.searchParams.set("key", opts.apiKey);
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, String(v));
    }
    const res = await request(url, path, true);
    return res.json();
  }

  return {
    /** Schema de conquistas; lista vazia se o jogo não tem ou esconde. */
    async getSchemaForGame(
      appId: number,
      lang: SteamLang,
    ): Promise<SchemaAchievement[]> {
      const raw = await webApi("ISteamUserStats/GetSchemaForGame/v2/", {
        appid: appId,
        l: lang,
      });
      const data = schemaResponse.parse(raw);
      return data.game?.availableGameStats?.achievements ?? [];
    },

    /** % global por apiName. Jogos sem conquistas respondem 403/vazio. */
    async getGlobalPercentages(appId: number): Promise<Map<string, number>> {
      let raw: unknown;
      try {
        raw = await webApi(
          "ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/",
          { gameid: appId },
          false,
        );
      } catch (err) {
        if (err instanceof SteamHttpError && err.status === 403) {
          return new Map();
        }
        throw err;
      }
      const parsed = percentagesResponse.safeParse(raw);
      if (!parsed.success) return new Map();
      return new Map(
        parsed.data.achievementpercentages.achievements.map((a) => [
          a.name,
          a.percent,
        ]),
      );
    },

    /** Dados da loja; null se o app saiu da loja (success=false). */
    async getAppDetails(
      appId: number,
      lang: SteamLang,
    ): Promise<AppDetails | null> {
      const url = new URL(`${STORE_API}/appdetails`);
      url.searchParams.set("appids", String(appId));
      url.searchParams.set("l", lang);
      // A loja não conta no limite da Web API.
      const res = await request(url, "store/appdetails", false);
      const raw = (await res.json()) as Record<
        string,
        { success: boolean; data?: unknown }
      > | null;
      const entry = raw?.[String(appId)];
      if (!entry?.success) return null;
      const parsed = appDetailsData.safeParse(entry.data);
      return parsed.success ? parsed.data : null;
    },

    async getPlayerSummaries(steamIds: string[]) {
      const raw = await webApi("ISteamUser/GetPlayerSummaries/v2/", {
        steamids: steamIds.join(","),
      });
      return playerSummaries.parse(raw).response.players;
    },
  };
}

export type SteamClient = ReturnType<typeof createSteamClient>;
