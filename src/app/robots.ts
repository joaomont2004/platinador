import type { MetadataRoute } from "next";
import { appUrl } from "@/env";

export default function robots(): MetadataRoute.Robots {
  const base = appUrl();
  // Previews da Vercel nunca devem ser indexados.
  const isPreview =
    process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
  return {
    rules: isPreview
      ? { userAgent: "*", disallow: "/" }
      : {
          userAgent: "*",
          allow: "/",
          disallow: [
            "/auth/",
            "/api/",
            "/pt/conta",
            "/en/conta",
            "/pt/perfil",
            "/en/perfil",
            "/pt/u/",
            "/pt/editor",
            "/en/editor",
            "/en/u/",
          ],
        },
    sitemap: `${base}/sitemap.xml`,
  };
}
