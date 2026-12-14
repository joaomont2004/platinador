"use client";

import { useSearchParams } from "next/navigation";

/** Aviso quando o callback da Steam é rejeitado (?erro=login|limite). */
export function LoginError({ message }: { message: string }) {
  const params = useSearchParams();
  const erro = params.get("erro");
  if (erro !== "login" && erro !== "limite") return null;
  return (
    <p
      role="alert"
      className="border-destructive/30 bg-destructive/10 text-destructive mb-6 rounded-lg border px-4 py-3 text-sm"
    >
      {message}
    </p>
  );
}
