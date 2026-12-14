"use client";

import { readConsent } from "@/lib/consent/store";
import { publicConfig } from "@/lib/public-config";

/** Eventos de produto medidos (roadmap Fase 11). Sem dados pessoais. */
export type AnalyticsEvent =
  | { name: "guide_view"; params: { app_id: number } }
  | { name: "item_checked"; params: { app_id: number; checked: boolean } }
  | { name: "login"; params?: undefined }
  | { name: "sync"; params: { status: string } };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let loaded = false;

/** Carrega o GA4 uma vez, só com consentimento de medição. */
export function loadAnalytics() {
  const id = publicConfig.gaId;
  if (loaded || !id || !readConsent()?.analytics) return;
  loaded = true;
  window.dataLayer ??= [];
  window.gtag = function gtag() {
    // gtag exige o objeto `arguments` original
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(s);
}

export function track(e: AnalyticsEvent) {
  if (!publicConfig.gaId || !readConsent()?.analytics) return;
  loadAnalytics();
  window.gtag?.("event", e.name, e.params ?? {});
}
