import type { Metadata } from "next";
import { Alegreya_Sans, Cinzel, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/analytics";
import { ConsentBanner } from "@/components/consent-banner";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { appUrl } from "@/env";
import { hasLocale, htmlLang, locales, ogLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { localePath } from "@/i18n/urls";
import "../globals.css";

const bodySans = Alegreya_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const display = Cinzel({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    metadataBase: new URL(appUrl()),
    title: { default: dict.site.title, template: `%s · ${dict.site.name}` },
    description: dict.site.description,
    openGraph: {
      siteName: dict.site.name,
      locale: ogLocale[lang],
      type: "website",
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <html
      lang={htmlLang[lang]}
      className={`dark ${bodySans.variable} ${display.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader lang={lang} dict={dict} />
        <div className="flex-1">{children}</div>
        <SiteFooter lang={lang} dict={dict} />
        <Analytics />
        <ConsentBanner
          t={dict.site.consent}
          policyHref={localePath(lang, "/privacidade")}
        />
      </body>
    </html>
  );
}
