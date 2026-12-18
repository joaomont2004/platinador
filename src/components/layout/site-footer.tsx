import Link from "next/link";
import { ConsentPreferencesButton } from "@/components/consent-banner";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { listsText } from "@/i18n/lists";
import { navText } from "@/i18n/nav";
import { supportText } from "@/i18n/support";
import { localePath } from "@/i18n/urls";
import { publicConfig } from "@/lib/public-config";

export function SiteFooter({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const l = dict.site.legal;
  const links = [
    ["/listas", listsText(lang).nav],
    ["/ranking", navText[lang].ranking],
    ["/ofertas", navText[lang].deals],
    ["/sobre", l.about],
    ["/contato", l.contact],
    ["/privacidade", l.privacy],
    ["/termos", l.terms],
  ] as const;
  return (
    <footer className="text-muted-foreground border-t text-xs">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6">
        <nav className="flex flex-wrap gap-x-4 gap-y-2">
          {links.map(([path, label]) => (
            <Link
              key={path}
              href={localePath(lang, path)}
              className="hover:text-foreground underline-offset-4 hover:underline"
            >
              {label}
            </Link>
          ))}
          {publicConfig.supportUrl ? (
            <a
              href={publicConfig.supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground underline-offset-4 hover:underline"
            >
              {supportText(lang).footer}
            </a>
          ) : null}
          <ConsentPreferencesButton label={l.cookies} />
        </nav>
        <p>{dict.site.footer}</p>
      </div>
    </footer>
  );
}
