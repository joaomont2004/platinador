import { isPlatinum } from "@/lib/profile/stats";

/** Minúsculas e sem acento, para comparar nomes. */
export function normalize(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

type Named = { namePt: string | null; nameEn: string | null };

/** Melhor jogo para a busca: começa com > contém. */
export function findGame<T extends Named>(list: T[], query: string): T | null {
  const q = normalize(query);
  if (!q) return null;
  let contains: T | null = null;
  for (const g of list) {
    const names = [g.namePt, g.nameEn]
      .filter(Boolean)
      .map((n) => normalize(n!));
    if (names.some((n) => n.startsWith(q))) return g;
    if (!contains && names.some((n) => n.includes(q))) contains = g;
  }
  return contains;
}

export function guideMessage(opts: {
  name: string;
  url: string;
  difficulty: number | null;
  hours: number | null;
}): string {
  const parts: string[] = [];
  if (opts.difficulty) parts.push(`dificuldade ${opts.difficulty}/10`);
  if (opts.hours) parts.push(`~${opts.hours}h`);
  const info = parts.length ? ` (${parts.join(", ")})` : "";
  return `🎮 **${opts.name}**${info}\nGuia de platina: ${opts.url}`;
}

export function guideNotFoundMessage(listUrl: string): string {
  return `Não encontrei esse jogo nos guias ainda. Veja a lista completa: ${listUrl}`;
}

export function profileMessage(opts: {
  name: string;
  platinums: number;
  url: string;
}): string {
  const n = opts.platinums;
  return `👤 **${opts.name}** tem ${n} ${n === 1 ? "platina" : "platinas"}.\nPerfil: ${opts.url}`;
}

export function profileNotFoundMessage(): string {
  return "Não encontrei esse perfil, ou ele não é público. Confira o handle e tente de novo.";
}

export function platinumAnnouncement(opts: {
  userName: string;
  gameName: string;
  profileUrl: string;
}): string {
  return `🏆 **${opts.userName}** platinou **${opts.gameName}**!\n${opts.profileUrl}`;
}

type Row = { unlocked: number | null; total: number | null };
export const MAX_ANNOUNCEMENTS = 3;

/**
 * appIds que viraram platina neste sync: tinham linha antiga sem platina e a
 * nova é platina. Jogos sem linha antiga não contam. Máximo `max`.
 */
export function detectNewPlatinums(
  oldRows: ReadonlyMap<number, Row>,
  newRows: ReadonlyMap<number, Row>,
  max = MAX_ANNOUNCEMENTS,
): number[] {
  const out: number[] = [];
  for (const [appId, next] of newRows) {
    const prev = oldRows.get(appId);
    // Linha antiga sem contagem (jogo não consultado antes) não conta.
    const known = prev && prev.unlocked !== null && prev.total !== null;
    if (known && !isPlatinum(prev) && isPlatinum(next)) out.push(appId);
    if (out.length >= max) break;
  }
  return out;
}
