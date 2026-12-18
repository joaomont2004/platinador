import Link from "next/link";
import { Suspense } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { listsText } from "@/i18n/lists";
import { navText } from "@/i18n/nav";
import { localePath } from "@/i18n/urls";
import { TrophyMark } from "./trophy-mark";
import { UserNav } from "./user-nav";

export function SiteHeader({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const other: Locale = lang === "pt" ? "en" : "pt";
  return (
    <header className="bg-card border-b">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link
          href={localePath(lang)}
          className="flex shrink-0 items-center gap-2 text-lg font-semibold tracking-tight"
        >
          <TrophyMark className="text-primary size-5" />
          {dict.site.name}
        </Link>
        <nav className="text-muted-foreground flex items-center gap-3 text-sm sm:gap-4">
          {/* No celular ficam só no rodapé, para caber o login. */}
          <Link
            href={localePath(lang, "/listas")}
            className="hidden hover:underline sm:inline"
          >
            {listsText(lang).nav}
          </Link>
          <Link
            href={localePath(lang, "/ranking")}
            className="hidden hover:underline sm:inline"
          >
            {navText[lang].ranking}
          </Link>
          <Link
            href={localePath(lang, "/ofertas")}
            className="hidden hover:underline sm:inline"
          >
            {navText[lang].deals}
          </Link>
          <Link
            href={localePath(other)}
            hrefLang={other === "pt" ? "pt-BR" : "en"}
            className="hover:underline"
          >
            {dict.site.otherLanguage}
          </Link>
          <Suspense fallback={<span className="inline-block h-6 w-28" />}>
            <UserNav lang={lang} dict={dict} />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
