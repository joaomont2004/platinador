import type { communityGuides, sources } from "@/db/schema";
import type { Dictionary } from "@/i18n/dictionaries";

type Guide = typeof communityGuides.$inferSelect;
type Source = typeof sources.$inferSelect;

/** Card com os guias da comunidade (só título, autor, nota e link). */
export function CommunityGuides({
  guides,
  dict,
}: {
  guides: Guide[];
  dict: Dictionary;
}) {
  if (guides.length === 0) return null;
  const S = dict.sources;
  return (
    <section aria-labelledby="comunidade" className="mt-10">
      <h2 id="comunidade" className="text-xl font-semibold">
        {S.communityTitle}
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">{S.communityNote}</p>
      <ul className="mt-3 divide-y rounded-lg border">
        {guides.map((g) => (
          <li key={g.publishedFileId} className="p-3 text-sm">
            <a
              href={`https://steamcommunity.com/sharedfiles/filedetails/?id=${g.publishedFileId}`}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-medium hover:underline"
            >
              {g.title}
            </a>
            <p className="text-muted-foreground text-xs">
              {g.authorName && `${S.by} ${g.authorName}`}
              {g.authorName && g.score !== null && " · "}
              {g.score !== null &&
                S.rating(Math.round(g.score * 100), g.votes ?? 0)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Rodapé de fontes com crédito e licença (CC BY-SA quando adaptado). */
export function SourcesFooter({
  sources: list,
  dict,
}: {
  sources: Source[];
  dict: Dictionary;
}) {
  if (list.length === 0) return null;
  const S = dict.sources;
  return (
    <section
      aria-labelledby="fontes"
      className="text-muted-foreground mt-12 border-t pt-6 text-sm"
    >
      <h2 id="fontes" className="text-foreground font-semibold">
        {S.title}
      </h2>
      <p className="mt-1">{S.intro}</p>
      <ul className="mt-3 space-y-2">
        {list.map((s) => (
          <li key={s.id}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-foreground underline underline-offset-4"
            >
              {s.title ?? s.url}
            </a>
            {s.author && ` · ${s.author}`}
            {s.license && ` · ${S.license}: ${s.license}`}
            {s.adapted && s.license && (
              <p className="text-xs">{S.adapted(s.license)}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
