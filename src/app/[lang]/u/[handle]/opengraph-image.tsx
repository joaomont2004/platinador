import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getLibrary, getPlatinums, getPublicUser } from "@/lib/profile/queries";
import { summarizeLibrary } from "@/lib/profile/stats";
import {
  OgChalice,
  OgFrame,
  inlineImage,
  ogColors,
  ogSize,
} from "@/lib/og/frame";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Platinador";

/** Prévia do perfil público: avatar, platinas e as mais recentes. */
export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; handle: string }>;
}) {
  await connection(); // o dono pode desligar o perfil a qualquer hora
  const { lang: raw, handle } = await params;
  const dict = getDictionary(hasLocale(raw) ? raw : "pt");
  const user = await getPublicUser(handle).catch(() => null);
  if (!user) {
    return new ImageResponse(
      <OgFrame>
        <span style={{ fontSize: 56 }}>{dict.plat.og.tagline}</span>
      </OgFrame>,
      size,
    );
  }
  const library = await getLibrary(user.id);
  const plats = await getPlatinums(library, user.id);
  const s = summarizeLibrary(library);
  const t = dict.plat.stats;
  const avatar = user.avatarUrl ? await inlineImage(user.avatarUrl) : null;

  return new ImageResponse(
    <OgFrame footer={dict.plat.og.tagline}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {avatar ? (
            <img
              src={avatar}
              width={120}
              height={120}
              alt=""
              style={{ borderRadius: 20, border: `3px solid ${ogColors.gold}` }}
            />
          ) : (
            <OgChalice size={120} />
          )}
          <span style={{ fontSize: 64, fontWeight: 700 }}>{user.name}</span>
        </div>
        <div style={{ display: "flex", gap: 56, marginTop: 40 }}>
          {[
            { label: t.platinums, value: String(s.platinums), gold: true },
            { label: t.inProgress, value: String(s.inProgress) },
            {
              label: t.avg,
              value: s.avgPct === null ? "–" : `${s.avgPct}%`,
            },
          ].map((i) => (
            <div
              key={i.label}
              style={{ display: "flex", flexDirection: "column" }}
            >
              <span
                style={{
                  fontSize: 88,
                  lineHeight: 1,
                  color: i.gold ? ogColors.gold : ogColors.text,
                }}
              >
                {i.value}
              </span>
              <span
                style={{ fontSize: 28, color: ogColors.muted, marginTop: 8 }}
              >
                {i.label}
              </span>
            </div>
          ))}
        </div>
        {plats.length > 0 && (
          <span
            style={{
              fontSize: 28,
              color: ogColors.muted,
              marginTop: 32,
              display: "flex",
            }}
          >
            {plats
              .slice(0, 3)
              .map((p) => p.name)
              .join(" · ")}
          </span>
        )}
      </div>
    </OgFrame>,
    size,
  );
}
