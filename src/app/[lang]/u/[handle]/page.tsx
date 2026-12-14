import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { LibraryList } from "@/components/profile/library-list";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { getLibrary, getPublicUser } from "@/lib/profile/queries";

export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return [{ lang: "pt", handle: "__placeholder__" }];
}

export default async function PublicProfilePage({
  params,
}: PageProps<"/[lang]/u/[handle]">) {
  const { lang, handle } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <Suspense
        fallback={<p className="text-muted-foreground">{dict.auth.loading}</p>}
      >
        <PublicProfile handle={handle} lang={lang} dict={dict} />
      </Suspense>
    </WithSidebarAd>
  );
}

async function PublicProfile({
  handle,
  lang,
  dict,
}: {
  handle: string;
  lang: Locale;
  dict: Dictionary;
}) {
  await connection(); // sempre fresco: o dono pode desligar a qualquer hora
  const user = await getPublicUser(handle);
  if (!user) notFound();
  const library = await getLibrary(user.id, 100);
  return (
    <>
      <div className="flex items-center gap-4">
        {user.avatarUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- avatar da CDN da Steam
          <img
            src={user.avatarUrl}
            alt=""
            width={64}
            height={64}
            className="rounded-lg"
          />
        )}
        <h1 className="text-2xl font-bold tracking-tight">
          {dict.profile.publicHeading(user.name)}
        </h1>
      </div>
      <h2 className="mt-8 text-xl font-semibold">{dict.profile.library}</h2>
      <LibraryList games={library} lang={lang} dict={dict} />
    </>
  );
}
