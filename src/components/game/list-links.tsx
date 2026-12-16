import Link from "next/link";
import type { ListDef } from "@/content/lists";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/urls";

/** Links em "chips" para as páginas de listas (home, guia, outras listas). */
export function ListLinks({
  lists,
  lang,
  className = "",
}: {
  lists: ListDef[];
  lang: Locale;
  className?: string;
}) {
  if (lists.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {lists.map((l) => (
        <li key={l.slug}>
          <Link
            href={localePath(lang, `/listas/${l.slug}`)}
            className="hover:border-primary hover:text-primary focus-visible:ring-ring/50 inline-block rounded-full border px-3 py-1 text-sm outline-none focus-visible:ring-3"
          >
            {l.label[lang]}
          </Link>
        </li>
      ))}
    </ul>
  );
}
