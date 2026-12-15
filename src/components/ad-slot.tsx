"use client";

import { useEffect, useRef, useState } from "react";
import { useConsent } from "@/lib/consent/use-consent";
import { publicConfig } from "@/lib/public-config";
import { cn } from "@/lib/utils";

type AdSlotProps = {
  /** ID numérico do bloco no AdSense (data-ad-slot); outro texto = só reservado. */
  slot: string;
  width: number;
  height: number;
  /** Texto do espaço reservado, no idioma da página. */
  label: string;
  className?: string;
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

let scriptPromise: Promise<void> | null = null;

/** Carrega o adsbygoogle.js uma única vez por página. */
function loadAdsense(client: string): Promise<void> {
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null; // adblock ou rede: tenta de novo na próxima página
      reject(new Error("adsense bloqueado"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/**
 * Anúncio com tamanho fixo (sem CLS). Só carrega o AdSense quando:
 * há client configurado, a pessoa aceitou anúncios e o bloco está perto da tela.
 * Sem isso (ou com adblock) mostra o espaço reservado.
 */
export function AdSlot({ slot, width, height, label, className }: AdSlotProps) {
  const consent = useConsent();
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "ad" | "blocked">("idle");
  const client = publicConfig.adsenseClient;
  const enabled = Boolean(client && consent?.ads && /^\d+$/.test(slot));

  useEffect(() => {
    if (!enabled || !client || !ref.current) return;
    const el = ref.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        loadAdsense(client)
          .then(() => {
            setState("ad");
            (window.adsbygoogle ??= []).push({});
          })
          .catch(() => setState("blocked"));
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enabled, client]);

  return (
    <aside
      ref={ref}
      aria-label={label}
      style={{ width, height }}
      className={cn(
        "bg-muted/40 text-muted-foreground relative flex max-w-full shrink-0 items-center justify-center overflow-hidden rounded-md border border-dashed text-xs",
        className,
      )}
    >
      {enabled && state !== "blocked" ? (
        <ins
          className="adsbygoogle"
          style={{ display: "inline-block", width, height }}
          data-ad-client={client ?? undefined}
          data-ad-slot={slot}
        />
      ) : (
        label
      )}
    </aside>
  );
}
