"use client";

import { useSearchParams } from "next/navigation";

/** Aviso quando o callback da Steam é rejeitado (/?erro=login). */
export function LoginError() {
  const params = useSearchParams();
  if (params.get("erro") !== "login") return null;
  return (
    <p
      role="alert"
      className="border-destructive/30 bg-destructive/10 text-destructive mb-6 rounded-lg border px-4 py-3 text-sm"
    >
      Não foi possível entrar com a Steam. Tente de novo.
    </p>
  );
}
