"use client";

import { useEffect } from "react";
import {
  loadAnalytics,
  track,
  type AnalyticsEvent,
} from "@/lib/analytics/events";
import { useConsent } from "@/lib/consent/use-consent";

/** Carrega o GA4 quando (e se) houver consentimento de medição. */
export function Analytics() {
  const consent = useConsent();
  useEffect(() => {
    if (consent?.analytics) loadAnalytics();
  }, [consent]);
  return null;
}

/** Dispara um evento uma vez ao montar (ex.: guia visto). */
export function TrackOnMount({ event }: { event: AnalyticsEvent }) {
  const consent = useConsent();
  const key = JSON.stringify(event);
  useEffect(() => {
    if (consent?.analytics) track(JSON.parse(key) as AnalyticsEvent);
  }, [consent?.analytics, key]);
  return null;
}

/**
 * Evento vindo de um redirect do servidor (?evento=login, ?sync=ok):
 * dispara e limpa o parâmetro da URL.
 */
export function TrackFromQuery() {
  const consent = useConsent();
  useEffect(() => {
    if (consent === undefined) return;
    const url = new URL(window.location.href);
    const evento = url.searchParams.get("evento");
    const sync = url.searchParams.get("sync");
    if (evento === "login") track({ name: "login" });
    if (sync) track({ name: "sync", params: { status: sync.slice(0, 20) } });
    if (evento) {
      url.searchParams.delete("evento");
      window.history.replaceState(null, "", url);
    }
  }, [consent]);
  return null;
}
