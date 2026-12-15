import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

export const STEAM_PRICES_TAG = "steam-prices";
const BATCH = 100;

export type SteamPrice = {
  finalCents: number;
  initialCents: number;
  discountPercent: number;
  finalFormatted: string;
  initialFormatted: string;
  currency: string;
};

const priceSchema = z.object({
  currency: z.string(),
  initial: z.number(),
  final: z.number(),
  discount_percent: z.number(),
  final_formatted: z.string(),
  initial_formatted: z.string(),
});

const entrySchema = z.object({
  success: z.boolean(),
  data: z.unknown().optional(),
});

/** Interpreta a resposta do appdetails; ignora entradas inválidas ou sem preço. */
export function parseSteamPrices(json: unknown): Map<number, SteamPrice> {
  const out = new Map<number, SteamPrice>();
  if (!json || typeof json !== "object" || Array.isArray(json)) return out;
  for (const [key, raw] of Object.entries(json)) {
    const appId = Number(key);
    if (!Number.isInteger(appId) || appId <= 0) continue;
    const entry = entrySchema.safeParse(raw);
    if (!entry.success || !entry.data.success) continue;
    const data = entry.data.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) continue;
    const po = priceSchema.safeParse(
      (data as { price_overview?: unknown }).price_overview,
    );
    if (!po.success) continue;
    out.set(appId, {
      finalCents: po.data.final,
      initialCents: po.data.initial,
      discountPercent: po.data.discount_percent,
      finalFormatted: po.data.final_formatted,
      initialFormatted: po.data.initial_formatted,
      currency: po.data.currency,
    });
  }
  return out;
}

/** Um lote (≤100 ids) em cache de horas; devolve objeto simples (serializável). */
async function fetchBatch(ids: number[]): Promise<Record<number, SteamPrice>> {
  "use cache";
  cacheLife("hours");
  cacheTag(STEAM_PRICES_TAG);
  // Erros sobem para não ficarem guardados no cache por horas.
  const url = `https://store.steampowered.com/api/appdetails?appids=${ids.join(",")}&filters=price_overview&cc=br`;
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Object.fromEntries(parseSteamPrices(await res.json()));
}

/** Preços da Steam Brasil. Nunca lança: em falha, devolve o que conseguiu. */
export async function getSteamPrices(
  appIds: number[],
): Promise<Map<number, SteamPrice>> {
  const ids = [...new Set(appIds)].sort((a, b) => a - b);
  const out = new Map<number, SteamPrice>();
  for (let i = 0; i < ids.length; i += BATCH) {
    try {
      const part = await fetchBatch(ids.slice(i, i + BATCH));
      for (const [k, v] of Object.entries(part)) out.set(Number(k), v);
    } catch (err) {
      console.error("getSteamPrices: falha ao consultar a Steam", err);
    }
  }
  return out;
}
