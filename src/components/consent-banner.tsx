"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { OPEN_CONSENT_EVENT, saveConsent } from "@/lib/consent/store";
import { useConsent } from "@/lib/consent/use-consent";

export type ConsentTexts = {
  title: string;
  body: string;
  policy: string;
  accept: string;
  reject: string;
  customize: string;
  ads: string;
  analytics: string;
  save: string;
};

/**
 * Aviso de cookies (LGPD). Até a pessoa escolher, nada de anúncio nem
 * analytics é carregado. Reabre pelo link "Preferências de cookies" do rodapé.
 */
export function ConsentBanner({
  t,
  policyHref,
}: {
  t: ConsentTexts;
  policyHref: string;
}) {
  const consent = useConsent();
  const [forced, setForced] = useState(false);
  const [custom, setCustom] = useState(false);
  const [ads, setAds] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const open = () => {
      setForced(true);
      setCustom(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  if (consent === undefined) return null; // ainda hidratando
  if (consent && !forced) return null;

  const choose = (c: { ads: boolean; analytics: boolean }) => {
    saveConsent(c);
    setForced(false);
    setCustom(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t.title}
      className="bg-background fixed inset-x-0 bottom-0 z-50 border-t shadow-lg"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 text-sm md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl space-y-2">
          <p className="font-semibold">{t.title}</p>
          <p className="text-muted-foreground">
            {t.body}{" "}
            <Link href={policyHref} className="underline underline-offset-4">
              {t.policy}
            </Link>
          </p>
          {custom && (
            <div className="flex flex-col gap-2 pt-1">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={ads}
                  onChange={(e) => setAds(e.target.checked)}
                />
                {t.ads}
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                />
                {t.analytics}
              </label>
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {custom ? (
            <Button size="sm" onClick={() => choose({ ads, analytics })}>
              {t.save}
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setCustom(true)}>
              {t.customize}
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => choose({ ads: false, analytics: false })}
          >
            {t.reject}
          </Button>
          <Button
            size="sm"
            onClick={() => choose({ ads: true, analytics: true })}
          >
            {t.accept}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Botão do rodapé que reabre as preferências. */
export function ConsentPreferencesButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="hover:text-foreground underline underline-offset-4"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
    >
      {label}
    </button>
  );
}
