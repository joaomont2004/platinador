import type { ReactNode } from "react";

/** Cores do tema Brasa e Ouro (mesmos valores do globals.css). */
export const ogColors = {
  bg: "#12100E",
  card: "#1C1915",
  text: "#ECE3D2",
  muted: "#ADA290",
  gold: "#D0A653",
  ember: "#E08A5A",
  border: "#3A332A",
};

export const ogSize = { width: 1200, height: 630 };

/** O mesmo cálice do TrophyMark, com cor fixa (o Satori não herda CSS). */
export function OgChalice({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={ogColors.gold}
      strokeWidth={1.6}
      strokeLinejoin="round"
    >
      <path d="M12 2.5l2 2.5-2 2.5-2-2.5z" />
      <path d="M7 9h10v2.5a5 5 0 0 1-10 0z" />
      <path d="M7 10H4.5a2.5 2.5 0 0 0 2.6 3M17 10h2.5a2.5 2.5 0 0 1-2.6 3" />
      <path d="M12 16.5V19M8.5 21.5h7l-1-2.5h-5z" />
    </svg>
  );
}

/** Moldura comum: fundo escuro, borda dourada fina e a marca no rodapé. */
export function OgFrame({
  children,
  footer,
  brand = true,
}: {
  children: ReactNode;
  footer?: string;
  /** false quando o conteúdo já mostra a marca grande (prévia do site). */
  brand?: boolean;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: ogColors.bg,
        color: ogColors.text,
        padding: 56,
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>{children}</div>
      {brand && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: `2px solid ${ogColors.border}`,
            paddingTop: 24,
            marginTop: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <OgChalice size={40} />
            <span
              style={{ fontSize: 34, fontWeight: 700, color: ogColors.gold }}
            >
              Platinador
            </span>
          </div>
          {footer && (
            <span style={{ fontSize: 24, color: ogColors.muted }}>
              {footer}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function OgChip({
  label,
  value,
  tone = "default",
}: {
  label?: string;
  value: string;
  tone?: "default" | "gold" | "ember";
}) {
  const color =
    tone === "gold"
      ? ogColors.gold
      : tone === "ember"
        ? ogColors.ember
        : ogColors.text;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 10,
        background: ogColors.card,
        border: `1px solid ${ogColors.border}`,
        borderRadius: 12,
        padding: "10px 18px",
        fontSize: 28,
      }}
    >
      {label && <span style={{ color: ogColors.muted }}>{label}</span>}
      <span style={{ color, fontWeight: 700 }}>{value}</span>
    </div>
  );
}

/**
 * Baixa a imagem com tempo limite e embute como data URL: se a CDN da Steam
 * falhar, a prévia sai sem capa em vez de quebrar.
 */
export async function inlineImage(url: string | null): Promise<string | null> {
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
