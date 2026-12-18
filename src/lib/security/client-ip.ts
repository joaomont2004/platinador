/**
 * IP do cliente para rate limit. Na Vercel, x-real-ip / o primeiro item de
 * x-forwarded-for são definidos pela borda e não podem ser forjados. Na
 * Cloudflare quem faz isso é o cf-connecting-ip; fora dela o cabeçalho viria
 * do próprio cliente, então só é lido quando o site não está na Vercel.
 */
export function clientIp(
  headers: Headers,
  onVercel: boolean = Boolean(process.env.VERCEL),
): string {
  if (!onVercel) {
    const cf = headers.get("cf-connecting-ip")?.trim();
    if (cf) return cf;
  }
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const fwd = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || "unknown";
}
