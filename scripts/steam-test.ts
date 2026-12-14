/**
 * Testa as chamadas da Steam e de wikis usadas pelo site.
 * Uso: npm run steam:test -- [appId] [steamId64]
 * Lê STEAM_API_KEY e STEAM_TEST_STEAMID do ambiente (.env.local).
 */
import { config } from "dotenv";

config({ path: [".env.local", ".env"], quiet: true });

const appId = Number(process.argv[2] ?? 367520); // Hollow Knight
const steamId = process.argv[3] ?? process.env.STEAM_TEST_STEAMID;
const key = process.env.STEAM_API_KEY;
const API = "https://api.steampowered.com";
const UA = "platinador-dev/0.1 (+https://platinador.com)";

type Result = { name: string; ok: boolean; detail: string };
const results: Result[] = [];

function redact(text: string) {
  return key ? text.replaceAll(key, "***") : text;
}

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: { "User-Agent": UA },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function check(name: string, fn: () => Promise<string>) {
  try {
    results.push({ name, ok: true, detail: await fn() });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    results.push({ name, ok: false, detail: redact(msg) });
  }
}

function needKey(): string {
  if (!key) throw new Error("STEAM_API_KEY ausente");
  return key;
}
function needSteamId(): string {
  if (!steamId)
    throw new Error("informe um steamId64 (arg ou STEAM_TEST_STEAMID)");
  return steamId;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function main() {
  console.log(`appId=${appId} steamId=${steamId ?? "(nenhum)"}\n`);

  await check("appdetails (loja)", async () => {
    const d: any = await getJson(
      `https://store.steampowered.com/api/appdetails?appids=${appId}&l=brazilian`,
    );
    const data = d[appId]?.data;
    if (!d[appId]?.success) throw new Error("success=false");
    return `${data.name} · ${data.achievements?.total ?? 0} conquistas`;
  });

  await check("GetGlobalAchievementPercentagesForApp", async () => {
    const d: any = await getJson(
      `${API}/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/?gameid=${appId}`,
    );
    const list = d.achievementpercentages.achievements as {
      name: string;
      percent: string;
    }[];
    const rarest = [...list].sort(
      (a, b) => Number(a.percent) - Number(b.percent),
    )[0];
    return `${list.length} conquistas · mais rara: ${rarest?.name} (${rarest?.percent}%)`;
  });

  await check("GetSchemaForGame (PT)", async () => {
    const d: any = await getJson(
      `${API}/ISteamUserStats/GetSchemaForGame/v2/?key=${needKey()}&appid=${appId}&l=brazilian`,
    );
    const list = d.game?.availableGameStats?.achievements ?? [];
    const first = list[0];
    return `${list.length} conquistas · ex.: "${first?.displayName}" — ${first?.description ?? "(oculta)"}`;
  });

  await check("GetPlayerSummaries", async () => {
    const d: any = await getJson(
      `${API}/ISteamUser/GetPlayerSummaries/v2/?key=${needKey()}&steamids=${needSteamId()}`,
    );
    const p = d.response.players[0];
    if (!p) throw new Error("perfil não encontrado");
    return `${p.personaname} · visibilidade=${p.communityvisibilitystate === 3 ? "pública" : "privada"}`;
  });

  await check("GetOwnedGames", async () => {
    const d: any = await getJson(
      `${API}/IPlayerService/GetOwnedGames/v1/?key=${needKey()}&steamid=${needSteamId()}&include_appinfo=1`,
    );
    if (d.response.game_count === undefined)
      throw new Error("lista vazia (detalhes de jogo privados?)");
    return `${d.response.game_count} jogos`;
  });

  await check("GetPlayerAchievements", async () => {
    const d: any = await getJson(
      `${API}/ISteamUserStats/GetPlayerAchievements/v1/?key=${needKey()}&steamid=${needSteamId()}&appid=${appId}&l=brazilian`,
    );
    const list = d.playerstats?.achievements ?? [];
    const done = list.filter((a: any) => a.achieved === 1).length;
    return `${done}/${list.length} desbloqueadas`;
  });

  // filetype=10 = k_PFI_MatchingFileType_AllGuides (9 é Greenlight)
  await check("IPublishedFileService/QueryFiles (guias)", async () => {
    const d: any = await getJson(
      `${API}/IPublishedFileService/QueryFiles/v1/?key=${needKey()}&appid=${appId}&filetype=10&query_type=0&numperpage=5&return_metadata=1&return_vote_data=1`,
    );
    const files = d.response?.publishedfiledetails ?? [];
    if (!files.length)
      throw new Error(
        `nenhum guia retornado (total=${d.response?.total ?? "?"})`,
      );
    return `${d.response.total} guias · top: "${files[0].title}"`;
  });

  await check("Plano B: página pública de guias", async () => {
    const res = await fetch(`https://steamcommunity.com/app/${appId}/guides/`, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(15_000),
    });
    const html = await res.text();
    const count = (html.match(/class="workshopItemTitle"/g) ?? []).length;
    if (!count) throw new Error("nenhum guia encontrado no HTML");
    return `${count} guias na primeira página`;
  });

  for (const [wiki, api] of [
    ["Terraria", "https://terraria.wiki.gg/api.php"],
    ["Stardew Valley", "https://stardewvalleywiki.com/mediawiki/api.php"],
  ] as const) {
    await check(`MediaWiki ${wiki}`, async () => {
      const s: any = await getJson(
        `${api}?action=query&list=search&srsearch=achievements&srlimit=1&format=json`,
      );
      const title = s.query.search[0]?.title;
      const p: any = await getJson(
        `${api}?action=parse&page=${encodeURIComponent(title)}&prop=sections&format=json`,
      );
      return `"${title}" · ${p.parse.sections.length} seções`;
    });
  }

  for (const r of results)
    console.log(`${r.ok ? "OK  " : "FALHA"} ${r.name}: ${r.detail}`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} ok`);
  process.exitCode = failed ? 1 : 0;
}

void main();
