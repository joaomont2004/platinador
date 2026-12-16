import { Markdown } from "@/components/markdown";
import type { Step } from "@/db/schema";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { missablesInStep } from "@/lib/games/step-missables";

export type RoadmapAchievement = {
  id: number;
  nameEn: string;
  namePt: string | null;
  missable: boolean;
};

/**
 * Roadmap em etapas; parágrafos separados por linha em branco. Conquistas
 * perdíveis citadas em negrito na etapa ganham um aviso no topo dela.
 */
export function Roadmap({
  steps,
  achievements = [],
  lang,
  dict,
}: {
  steps: Step[];
  achievements?: RoadmapAchievement[];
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
          const missables = missablesInStep(body, achievements);
          return (
            <li
              key={s.id}
              id={`etapa-${i + 1}`}
              className="scroll-mt-4 rounded-lg border p-4"
            >
              <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                {dict.game.step(i + 1)}
              </p>
              <h3 className="mt-1 font-semibold">{title}</h3>
              {missables.length > 0 && (
                <div
                  role="note"
                  className="mt-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm"
                >
                  <p className="font-medium">⚠ {dict.seo.missableInStep}</p>
                  <p className="text-muted-foreground text-xs">
                    {dict.seo.missableInStepHint}
                  </p>
                  <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                    {missables.map((a) => (
                      <li key={a.id}>
                        <a
                          href={`#conquista-${a.id}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {lang === "pt" ? (a.namePt ?? a.nameEn) : a.nameEn}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {body && (
                <Markdown className="text-muted-foreground mt-2 text-sm">
                  {body}
                </Markdown>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
