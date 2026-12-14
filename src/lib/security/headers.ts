/**
 * Cabeçalhos de segurança aplicados a todas as rotas (next.config.ts).
 * CSP: Next injeta scripts inline de hidratação sem nonce nas páginas
 * pré-renderizadas, então 'unsafe-inline' fica em script-src por enquanto;
 * a Fase 10 adiciona os domínios do AdSense/CMP aqui.
 */
const steamImages = [
  "https://*.steamstatic.com",
  "https://steamcdn-a.akamaihd.net",
  "https://media.steampowered.com",
  "https://steamuserimages-a.akamaihd.net",
];

export function contentSecurityPolicy(isDev: boolean): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", ...steamImages],
    "font-src": ["'self'", "data:"],
    "connect-src": ["'self'", ...(isDev ? ["ws:"] : [])],
    "frame-src": ["'none'"],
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

export function securityHeaders(isDev: boolean) {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(isDev) },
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
