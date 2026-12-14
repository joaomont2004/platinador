/**
 * Lê itens colados no painel (JSON ou CSV) e valida antes de salvar.
 * Campos: namePt, nameEn, locationPt, locationEn, chapter, missable, achievement.
 * "achievement" é o apiName da conquista (ex.: STEELSOUL_COMPLETION).
 */
import { z } from "zod";

const truthy = (v: unknown) =>
  v === true ||
  (typeof v === "string" && /^(1|true|sim|yes|x)$/i.test(v.trim()));

const itemSchema = z.object({
  namePt: z.string().trim().min(1).max(200),
  nameEn: z.string().trim().min(1).max(200),
  locationPt: z.string().trim().max(300).optional().nullable(),
  locationEn: z.string().trim().max(300).optional().nullable(),
  chapter: z.string().trim().max(100).optional().nullable(),
  missable: z.unknown().optional().transform(truthy),
  achievement: z.string().trim().max(200).optional().nullable(),
});

export type ParsedItem = z.infer<typeof itemSchema>;
export type ParseResult =
  { ok: true; items: ParsedItem[] } | { ok: false; errors: string[] };

/** CSV simples com aspas duplas; primeira linha = cabeçalho. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === "," || c === ";") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((f) => f.trim())) rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim())) rows.push(row);
  const [header, ...body] = rows;
  if (!header) return [];
  const keys = header.map((h) => h.trim());
  return body.map((r) =>
    Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])),
  );
}

export function parseItemsInput(text: string, maxItems = 1000): ParseResult {
  const trimmed = text.trim();
  if (!trimmed) return { ok: false, errors: ["Nada para importar."] };
  let raw: unknown[];
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const data: unknown = JSON.parse(trimmed);
      raw = Array.isArray(data)
        ? data
        : Array.isArray((data as { items?: unknown[] }).items)
          ? (data as { items: unknown[] }).items
          : [data];
    } catch (e) {
      return { ok: false, errors: [`JSON inválido: ${(e as Error).message}`] };
    }
  } else {
    raw = parseCsv(trimmed);
  }
  if (raw.length > maxItems) {
    return { ok: false, errors: [`Máximo de ${maxItems} itens por vez.`] };
  }
  const items: ParsedItem[] = [];
  const errors: string[] = [];
  raw.forEach((r, i) => {
    const parsed = itemSchema.safeParse(r);
    if (parsed.success) items.push(parsed.data);
    else
      errors.push(
        `Linha ${i + 1}: ${parsed.error.issues.map((x) => `${x.path.join(".")} ${x.message}`).join("; ")}`,
      );
  });
  return errors.length ? { ok: false, errors } : { ok: true, items };
}
