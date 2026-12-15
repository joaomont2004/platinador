import { ImageResponse } from "next/og";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getGameWithAchievements } from "@/lib/games/queries";
import { formatPercent, rarestPercent } from "@/lib/games/stats";
import { OgChip, OgFrame, ogColors, ogSize } from "@/lib/og/frame";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Platinador";

/** Prévia do guia para WhatsApp, Discord e redes: capa, nome e a ficha. */
export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: raw, slug } = await params;
  const lang = hasLocale(raw) ? raw : "pt";
  const dict = getDictionary(lang);
  const data = await getGameWithAchievements(slug).catch(() => null);
  if (!data) {
    return new ImageResponse(
      <OgFrame>
        <div style={{ display: "flex", fontSize: 56, alignItems: "center" }}>
          {dict.plat.og.tagline}
        </div>
      </OgFrame>,
      size,
    );
  }
  const { game, achievements } = data;
  const name = lang === "pt" ? (game.namePt ?? game.nameEn) : game.nameEn;
  const rarest = rarestPercent(achievements);
  const g = dict.game;
  const missable = achievements.some((a) => a.tags.includes("missable"));
  const cover = await inlineImage(game.headerImageUrl);

  return new ImageResponse(
    <OgFrame footer={dict.plat.og.tagline}>
      <div style={{ display: "flex", gap: 44, width: "100%" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minWidth: 0,
          }}
        >
          <span style={{ fontSize: 30, color: ogColors.gold }}>
            {dict.plat.og.guide}
          </span>
          <span
            style={{
              fontSize: name.length > 28 ? 58 : 72,
              fontWeight: 700,
              lineHeight: 1.05,
              marginTop: 10,
            }}
          >
            {name}
          </span>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 32,
            }}
          >
            {game.difficulty && (
              <OgChip
                label={g.difficulty}
                value={`${game.difficulty}/10`}
                tone="gold"
              />
            )}
            {game.hours && (
              <OgChip label={g.hoursLabel} value={g.hours(game.hours)} />
            )}
            <OgChip
              label={g.achievements}
              value={String(achievements.length)}
            />
            {rarest !== null && (
              <OgChip
                label={dict.plat.og.rarest}
                value={formatPercent(rarest, lang)}
              />
            )}
            {(game.hasMissable || missable) && (
              <OgChip value={g.tags.missable} tone="ember" />
            )}
          </div>
        </div>
        {cover && (
          <img
            src={cover}
            width={460}
            height={215}
            alt=""
            style={{
              borderRadius: 16,
              border: `2px solid ${ogColors.border}`,
              objectFit: "cover",
            }}
          />
        )}
      </div>
    </OgFrame>,
    size,
  );
}

/**
 * Baixa a capa com tempo limite e embute como data URL: se a CDN da Steam
 * falhar, a prévia sai sem capa em vez de quebrar.
 */
async function inlineImage(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const type = res.headers.get("content-type") ?? "image/jpeg";
    if (!type.startsWith("image/")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}
