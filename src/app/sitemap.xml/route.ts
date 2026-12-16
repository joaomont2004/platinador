import { connection } from "next/server";
import { appUrl } from "@/env";
import { locales } from "@/i18n/config";
import { xmlResponse } from "@/lib/seo/sitemap";

/** Índice dos sitemaps por idioma (/sitemap-pt.xml e /sitemap-en.xml). */
export async function GET() {
  await connection();
  const base = appUrl();
  return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${locales.map((l) => `  <sitemap><loc>${base}/sitemap-${l}.xml</loc></sitemap>`).join("\n")}
</sitemapindex>
`);
}
