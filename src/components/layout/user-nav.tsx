import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath } from "@/i18n/urls";
import { getCurrentUser, hasRole } from "@/lib/auth/dal";

/** Lê a sessão: renderize sempre dentro de <Suspense>. */
export async function UserNav({
  lang,
  dict,
}: {
  lang: Locale;
  dict: Dictionary;
}) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      // Link comum (não <Link>): a rota redireciona para fora do site.
      // eslint-disable-next-line @next/next/no-html-link-for-pages
      <a
        href="/auth/steam"
        className="text-foreground hover:underline"
        rel="nofollow"
      >
        {dict.auth.signIn}
      </a>
    );
  }
  return (
    <span className="flex items-center gap-3 sm:gap-4">
      {hasRole(user, "editor") && (
        <Link
          href={localePath(lang, "/editor")}
          className="text-foreground font-medium whitespace-nowrap hover:underline"
        >
          {/* No celular o texto longo quebrava o topo em três linhas. */}
          <span className="sm:hidden">Editor</span>
          <span className="hidden sm:inline">{dict.auth.editor}</span>
        </Link>
      )}
      <Link
        href={localePath(lang, "/conta")}
        className="text-foreground flex items-center gap-2 hover:underline"
      >
        {user.avatarUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- avatar da CDN da Steam
          <img
            src={user.avatarUrl}
            alt=""
            width={24}
            height={24}
            className="rounded"
          />
        )}
        <span className="max-w-28 truncate sm:max-w-none">{user.name}</span>
      </Link>
    </span>
  );
}
