"use client";

import { useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

type Labels = {
  label: string;
  whatsapp: string;
  copy: string;
  copied: string;
  more: string;
};

/**
 * Compartilhar sem scripts de terceiros: link do WhatsApp, copiar link e o
 * menu nativo do celular quando existir. `path` é relativo ao site.
 */
export function ShareButtons({
  path,
  text,
  labels,
  className,
}: {
  path: string;
  text: string;
  labels: Labels;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const canNative = useSyncExternalStore(
    noop,
    () => "share" in navigator,
    () => false,
  );
  const url = () => new URL(path, window.location.origin).toString();
  const btn =
    "focus-visible:ring-ring/50 hover:bg-muted inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm outline-none focus-visible:ring-3";

  return (
    <div
      className={cn("flex flex-wrap items-center gap-2", className)}
      role="group"
      aria-label={labels.label}
    >
      <button
        type="button"
        className={btn}
        onClick={() =>
          window.open(
            `https://wa.me/?text=${encodeURIComponent(`${text} ${url()}`)}`,
            "_blank",
            "noopener,noreferrer",
          )
        }
      >
        <WhatsIcon />
        {labels.whatsapp}
      </button>
      <button
        type="button"
        className={btn}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url());
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            // sem permissão de área de transferência: ignora
          }
        }}
      >
        <LinkIcon />
        <span aria-live="polite">{copied ? labels.copied : labels.copy}</span>
      </button>
      {canNative && (
        <button
          type="button"
          className={btn}
          onClick={() =>
            navigator.share({ title: text, url: url() }).catch(() => {})
          }
        >
          <ShareIcon />
          {labels.more}
        </button>
      )}
    </div>
  );
}

const noop = () => () => {};

const iconProps = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "size-4",
};

function WhatsIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
      <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a5 5 0 0 1-2.8-2.8l.8-1-1-2z" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg {...iconProps}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 3v12M7 8l5-5 5 5" />
      <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  );
}
