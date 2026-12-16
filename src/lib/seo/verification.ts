/**
 * Verificação do Google Search Console por uma única variável,
 * GOOGLE_SITE_VERIFICATION, que aceita os dois métodos do Google:
 * - Tag HTML: o código do content="..." (ou a tag <meta> inteira colada).
 * - Arquivo HTML: o nome do arquivo, ex.: google1234abcd.html.
 * Vários valores podem ir separados por vírgula ou espaço.
 */
export type GoogleVerification = { tokens: string[]; files: string[] };

export function parseGoogleVerification(
  raw: string | undefined,
): GoogleVerification {
  const result: GoogleVerification = { tokens: [], files: [] };
  if (!raw?.trim()) return result;
  // Tag inteira colada: pega só os valores de content="...".
  const fromTags = [...raw.matchAll(/content\s*=\s*["']([^"']+)["']/gi)].map(
    (m) => m[1],
  );
  const parts = fromTags.length > 0 ? fromTags : raw.split(/[\s,]+/);
  for (const part of parts) {
    const v = part.trim();
    if (!v) continue;
    if (/^google[0-9a-z]+\.html$/i.test(v)) result.files.push(v);
    else if (/^[\w-]{10,}$/.test(v)) result.tokens.push(v);
  }
  return result;
}

export function googleVerification(): GoogleVerification {
  return parseGoogleVerification(process.env.GOOGLE_SITE_VERIFICATION);
}
