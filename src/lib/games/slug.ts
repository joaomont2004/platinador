/** "Hollow Knight: Silksong™" → "hollow-knight-silksong". */
export function slugify(name: string): string {
  return (
    name
      .replace(/[™®©]/g, "") // ™ ® © (antes do NFKD, que vira "TM")
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "") // acentos
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80)
      .replace(/-+$/g, "") || "jogo"
  );
}
