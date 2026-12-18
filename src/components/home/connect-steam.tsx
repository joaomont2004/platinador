import Link from "next/link";
import { TrophyMark } from "@/components/layout/trophy-mark";
import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { homeText } from "@/i18n/home";
import { localePath } from "@/i18n/urls";

/** Vitrine para visitantes: "conecte sua Steam e veja seu progresso". */
export function ConnectSteam({ lang }: { lang: Locale }) {
  const t = homeText(lang).guest;
  return (
    <section
      aria-labelledby="conecte"
      className="border-primary/40 from-primary/10 @container mt-8 rounded-xl border bg-linear-to-br to-transparent p-5 sm:p-6"
    >
      {/* Container queries: a coluna principal muda de largura com o anúncio lateral. */}
      <div className="grid gap-6 @3xl:grid-cols-[1fr_minmax(0,18rem)]">
        <div>
          <h2 id="conecte" className="text-2xl font-bold tracking-tight">
            {t.title}
          </h2>
          <p className="mt-2 max-w-prose">{t.text}</p>
          <ul className="mt-4 grid gap-3 @xl:grid-cols-3">
            {t.benefits.map((b) => (
              <li key={b.title} className="text-sm">
                <p className="flex items-start gap-1.5 font-semibold">
                  <TrophyMark className="text-primary mt-0.5 size-4" />
                  {b.title}
                </p>
                <p className="text-muted-foreground mt-1">{b.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {/* Link comum (não <Link>): a rota redireciona para a Steam. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/auth/steam"
              rel="nofollow"
              className={buttonVariants({ size: "lg", className: "px-4" })}
            >
              {t.cta}
            </a>
            <Link
              href={localePath(lang, "/jogos")}
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "px-4",
              })}
            >
              {t.secondary}
            </Link>
          </div>
          <p className="text-muted-foreground mt-3 text-xs">{t.safe}</p>
        </div>
        <figure
          aria-label={t.exampleLabel}
          className="bg-card self-start rounded-lg border p-4"
        >
          <figcaption className="text-muted-foreground text-xs uppercase">
            {t.exampleLabel}
          </figcaption>
          <ul className="mt-3 space-y-3" aria-hidden="true">
            {t.example.map((g) => {
              const pct = Math.round((g.u / g.t) * 100);
              const done = g.u === g.t;
              return (
                <li key={g.name}>
                  <p className="flex justify-between text-sm">
                    <span className="font-medium">{g.name}</span>
                    <span
                      className={
                        "tabular-nums" +
                        (done ? " text-primary font-semibold" : "")
                      }
                    >
                      {done ? t.exampleDone : `${g.u}/${g.t}`}
                    </span>
                  </p>
                  <span className="bg-muted mt-1 block h-1.5 overflow-hidden rounded-full">
                    <span
                      className="bg-primary block h-full"
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </figure>
      </div>
    </section>
  );
}
