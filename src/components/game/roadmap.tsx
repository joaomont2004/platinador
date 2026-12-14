import type { Step } from "@/db/schema";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** Roadmap em etapas; parágrafos separados por linha em branco. */
export function Roadmap({
  steps,
  lang,
  dict,
}: {
  steps: Step[];
  lang: Locale;
  dict: Dictionary;
}) {
  if (steps.length === 0) return null;
  return (
    <section aria-labelledby="roadmap" className="mt-10">
      <h2 id="roadmap" className="text-xl font-semibold">
        {dict.game.roadmap}
      </h2>
      <ol className="mt-4 space-y-4">
        {steps.map((s, i) => {
          const title = lang === "pt" ? s.titlePt : s.titleEn;
          const body = lang === "pt" ? s.bodyPt : s.bodyEn;
          return (
            <li key={s.id} className="rounded-lg border p-4">
              <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                {dict.game.step(i + 1)}
              </p>
              <h3 className="mt-1 font-semibold">{title}</h3>
              {body
                .split(/\n{2,}/)
                .filter(Boolean)
                .map((p, j) => (
                  <p key={j} className="text-muted-foreground mt-2 text-sm">
                    {p}
                  </p>
                ))}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
