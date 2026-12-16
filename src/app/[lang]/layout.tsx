import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/analytics";
import { ConsentBanner } from "@/components/consent-banner";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { appUrl } from "@/env";
import { googleVerification } from "@/lib/seo/verification";
import { hasLocale, htmlLang, locales, ogLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { localePath } from "@/i18n/urls";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Só o editor usa a fonte mono: sem preload nas páginas públicas.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

// Vercel Analytics/Speed Insights só existem na Vercel (na Cloudflare o
// script /_vercel/insights daria 404). VERCEL=1 vem do build da Vercel.
const onVercel = Boolean(process.env.VERCEL);

export const viewport: Viewport = { themeColor: "#12100E" };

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
    // Search Console: GOOGLE_SITE_VERIFICATION na Vercel (mudar exige novo deploy).
    verification: { google: googleVerification().tokens },
    icons: { apple: "/icons/apple-touch-icon.png" },
    appleWebApp: { title: dict.site.name, statusBarStyle: "black-translucent" },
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
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader lang={lang} dict={dict} />
        <div className="flex-1">{children}</div>
        <SiteFooter lang={lang} dict={dict} />
        <Analytics />
        {/* Sem cookies: só conta visitas e mede velocidade (ver privacidade). */}
        {onVercel && <VercelAnalytics />}
        {onVercel && <SpeedInsights />}
        <ConsentBanner
          t={dict.site.consent}
          policyHref={localePath(lang, "/privacidade")}
        />
      </body>
    </html>
  );
}
