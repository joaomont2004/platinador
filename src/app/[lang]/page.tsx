import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { LoginError } from "@/components/login-error";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/urls";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { alternates: alternates(lang) };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <Suspense>
        <LoginError message={dict.home.loginError} />
      </Suspense>
      <h1 className="text-3xl font-bold tracking-tight">{dict.home.heading}</h1>
      <p className="text-muted-foreground mt-3 max-w-prose">
        {dict.home.intro}
      </p>
    </WithSidebarAd>
  );
}
