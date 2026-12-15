import { ImageResponse } from "next/og";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { OgChalice, OgFrame, ogColors, ogSize } from "@/lib/og/frame";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Platinador";

/** Prévia padrão do site (home, lista de jogos e páginas sem prévia própria). */
export default async function Image({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: raw } = await params;
  const dict = getDictionary(hasLocale(raw) ? raw : "pt");
  return new ImageResponse(
    <OgFrame brand={false}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 28,
        }}
      >
        <OgChalice size={120} />
        <span style={{ fontSize: 80, fontWeight: 700, color: ogColors.gold }}>
          Platinador
        </span>
        <span style={{ fontSize: 40, maxWidth: 1000, lineHeight: 1.2 }}>
          {dict.plat.og.tagline}
        </span>
      </div>
    </OgFrame>,
    size,
  );
}
