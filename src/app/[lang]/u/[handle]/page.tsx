import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { LibraryList } from "@/components/profile/library-list";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { getLibrary, getPlatinums, getPublicUser } from "@/lib/profile/queries";
import { PlatinumShelf } from "@/components/profile/platinum-shelf";
import { ProfileStats } from "@/components/profile/profile-stats";
import { ShareButtons } from "@/components/share-buttons";
import { localePath } from "@/i18n/urls";
import { rankingText } from "@/i18n/ranking";
import { getChallengeBadges } from "@/lib/ranking/queries";
import { TrophyMark } from "@/components/layout/trophy-mark";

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
  const library = await getLibrary(user.id);
  const platinums = await getPlatinums(library, user.id);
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
      <ProfileStats library={library} dict={dict} />
      <ShareButtons
        className="mt-4"
        path={localePath(lang, `/u/${handle}`)}
        text={dict.plat.profileShare(user.name)}
        labels={dict.plat.share}
      />
      <PlatinumShelf platinums={platinums} lang={lang} dict={dict} />
      <Suspense fallback={null}>
        <ChallengeBadges userId={user.id} lang={lang} />
      </Suspense>
      <h2 className="mt-8 text-xl font-semibold">{dict.profile.library}</h2>
      <LibraryList games={library.slice(0, 100)} lang={lang} dict={dict} />
    </>
  );
}

/** Selos dos desafios do mês que a pessoa platinou dentro do prazo. */
async function ChallengeBadges({
  userId,
  lang,
}: {
  userId: string;
  lang: Locale;
}) {
  const badges = await getChallengeBadges(userId);
  if (badges.length === 0) return null;
  const rt = rankingText(lang);
  return (
    <section aria-labelledby="desafios" className="mt-8">
      <h2 id="desafios" className="text-xl font-semibold">
        {rt.badgesTitle}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {badges.map((b) => (
          <li
            key={b.month}
            className="border-primary/40 bg-card flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
          >
            <TrophyMark className="text-primary size-4" />
            {rt.badge(
              rt.monthLabel(b.month),
              lang === "pt" ? (b.game.namePt ?? b.game.nameEn) : b.game.nameEn,
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
