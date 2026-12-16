import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security/headers";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    // Arquivo de verificação do Google Search Console (ver GOOGLE_SITE_VERIFICATION).
    return [
      {
        source: "/:file(google[0-9a-zA-Z]+\\.html)",
        destination: "/api/google-verification/:file",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(
          process.env.NODE_ENV !== "production",
          Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim()),
          Boolean(process.env.NEXT_PUBLIC_GA_ID?.trim()),
        ),
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
