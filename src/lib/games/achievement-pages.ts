/**
 * Páginas próprias por conquista ("como pegar a conquista X"). Só ganham
 * página as conquistas com dica de verdade no idioma, para não encher o
 * Google de páginas rasas; as outras ficam só como âncora no guia.
 */
import type { Locale } from "@/i18n/config";
import { slugify } from "./slug";

/** Dica mínima (caracteres) para a conquista ganhar página. */
export const MIN_TIP = 160;
/** Com checklist ligado (>= MIN_ITEMS itens) basta uma dica menor. */
export const MIN_TIP_WITH_ITEMS = 60;
export const MIN_ITEMS = 3;

type Tipped = { tipPt: string | null; tipEn: string | null };

/** Texto da dica escrito no idioma (sem cair para o outro idioma). */
export function ownTip(a: Tipped, lang: Locale): string {
  return ((lang === "pt" ? a.tipPt : a.tipEn) ?? "").trim();
}

export function hasAchievementPage(
  a: Tipped,
  lang: Locale,
  itemCount = 0,
): boolean {
  const len = ownTip(a, lang).length;
  return (
    len >= MIN_TIP || (itemCount >= MIN_ITEMS && len >= MIN_TIP_WITH_ITEMS)
  );
}

/**
 * Slug estável de cada conquista dentro do jogo, pelo nome em inglês
 * (o mesmo nos dois idiomas, o que mantém o hreflang simples). Repetidos
 * ganham sufixo pela ordem do id.
 */
export function achievementSlugs(
  list: { id: number; nameEn: string; apiName: string }[],
): Map<number, string> {
  const out = new Map<number, string>();
  const used = new Set<string>();
  for (const a of [...list].sort((x, y) => x.id - y.id)) {
    let base = slugify(a.nameEn);
    if (base === "jogo") base = slugify(a.apiName);
    let s = base;
    for (let n = 2; used.has(s); n++) s = `${base}-${n}`;
    used.add(s);
    out.set(a.id, s);
  }
  return out;
}

/** Markdown → texto corrido, para meta description. */
export function plainText(md: string, max = 155): string {
  const t = md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#]+/g, "")
    .replace(/^\s*[-+]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length)}…`;
}
