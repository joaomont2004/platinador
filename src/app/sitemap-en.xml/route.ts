import { connection } from "next/server";
import { sitemapEntries, sitemapXml, xmlResponse } from "@/lib/seo/sitemap";

/** Sitemap só com as páginas em EN (dados em cache de 1 h). */
export async function GET() {
  await connection();
  return xmlResponse(sitemapXml(await sitemapEntries("en")));
}
