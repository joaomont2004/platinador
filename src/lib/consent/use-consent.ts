"use client";

import { useSyncExternalStore } from "react";
import { CONSENT_KEY, parseConsent, subscribeConsent } from "./store";

const getSnapshot = () => {
  try {
    return window.localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
};

/** Consentimento atual; `undefined` no servidor/hidratação (ainda não sabemos). */
export function useConsent() {
  const raw = useSyncExternalStore(
    subscribeConsent,
    getSnapshot,
    () => undefined,
  );
  return raw === undefined ? undefined : parseConsent(raw);
}
