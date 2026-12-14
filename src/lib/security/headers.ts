/**
 * Cabeçalhos de segurança aplicados a todas as rotas (next.config.ts).
 * CSP: Next injeta scripts inline de hidratação sem nonce nas páginas
 * pré-renderizadas, então 'unsafe-inline' fica em script-src por enquanto;
 * Domínios do Google Ads só entram quando o AdSense está configurado, e o
 * script só carrega após consentimento (components/ad-slot.tsx).
 */
const steamImages = [
  "https://*.steamstatic.com",
  "https://steamcdn-a.akamaihd.net",
  "https://media.steampowered.com",
  "https://steamuserimages-a.akamaihd.net",
];

/** Hosts do AdSense (scripts, iframes, imagens e medições). */
const googleAds = [
  "https://pagead2.googlesyndication.com",
  "https://*.googlesyndication.com",
  "https://*.doubleclick.net",
  "https://*.googleadservices.com",
  "https://*.adtrafficquality.google",
  "https://fundingchoicesmessages.google.com",
  "https://www.google.com",
  "https://adservice.google.com",
  "https://adservice.google.com.br",
];
const googleAdsMedia = [
  ...googleAds,
  "https://*.google.com",
  "https://*.google.com.br",
  "https://*.gstatic.com",
];

/** Hosts do GA4. */
const googleAnalytics = [
  "https://www.googletagmanager.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
];

export function contentSecurityPolicy(
  isDev: boolean,
  ads = false,
  analytics = false,
): string {
  const a = (list: string[]) => [
    ...(ads ? list : []),
    ...(analytics ? googleAnalytics : []),
  ];
  const sentry = process.env.NEXT_PUBLIC_SENTRY_DSN
    ? ["https://*.ingest.sentry.io", "https://*.ingest.us.sentry.io"]
    : [];
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
      ...a(googleAds),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      ...steamImages,
      ...a(googleAdsMedia),
    ],
    "font-src": ["'self'", "data:"],
    "connect-src": [
      "'self'",
      ...sentry,
      ...(isDev ? ["ws:"] : []),
      ...a(googleAds),
    ],
    "frame-src": ads ? googleAdsMedia : ["'none'"],
    "frame-ancestors": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "upgrade-insecure-requests": [],
  };
  return Object.entries(directives)
    .filter(([k]) => !(isDev && k === "upgrade-insecure-requests"))
    .map(([k, v]) => [k, ...v].join(" "))
    .join("; ");
}

export function securityHeaders(
  isDev: boolean,
  ads = false,
  analytics = false,
) {
  return [
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy(isDev, ads, analytics),
    },
    {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
}
