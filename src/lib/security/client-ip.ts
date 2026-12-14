/**
 * IP do cliente para rate limit. Na Vercel, x-real-ip / o primeiro item de
 * x-forwarded-for são definidos pela borda e não podem ser forjados.
 */
export function clientIp(headers: Headers): string {
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const fwd = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || "unknown";
}
