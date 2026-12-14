/**
 * Consentimento de cookies (LGPD), guardado só no navegador.
 * Nenhum script de anúncio ou analytics carrega sem `ads`/`analytics` = true.
 */
export type Consent = { v: 1; ads: boolean; analytics: boolean; at: string };

export const CONSENT_KEY = "plt_consent";
export const CONSENT_EVENT = "plt:consent";
export const OPEN_CONSENT_EVENT = "plt:consent-open";

export function parseConsent(raw: string | null): Consent | null {
  if (!raw) return null;
  try {
    const c = JSON.parse(raw) as Partial<Consent>;
    if (
      c.v !== 1 ||
      typeof c.ads !== "boolean" ||
      typeof c.analytics !== "boolean"
    )
      return null;
    return { v: 1, ads: c.ads, analytics: c.analytics, at: String(c.at ?? "") };
  } catch {
    return null;
  }
}

export function readConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    return parseConsent(window.localStorage.getItem(CONSENT_KEY));
  } catch {
    return null;
  }
}

export function saveConsent(choice: { ads: boolean; analytics: boolean }) {
  const c: Consent = { v: 1, ...choice, at: new Date().toISOString() };
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(c));
  } catch {
    // modo privado sem storage: vale só para esta página
  }
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: c }));
  return c;
}

/** Hook-friendly: assina mudanças de consentimento. */
export function subscribeConsent(cb: () => void) {
  window.addEventListener(CONSENT_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CONSENT_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
