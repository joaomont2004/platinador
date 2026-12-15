"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { submitSuggestion } from "@/lib/suggestions/actions";
import type { SuggestionState } from "@/lib/suggestions/input";

export type SuggestLabels = {
  title: string;
  intro: string;
  achievement: string;
  general: string;
  body: string;
  placeholder: string;
  send: string;
  sending: string;
  ok: string;
  errors: Record<
    Extract<SuggestionState, { status: "error" }>["reason"],
    string
  >;
  signIn: string;
};

/** Formulário "sugerir correção": vai para a fila de moderação do editor. */
export function SuggestForm({
  appId,
  lang,
  achievements,
  labels,
}: {
  appId: number;
  lang: "pt" | "en";
  achievements: { id: number; name: string }[];
  labels: SuggestLabels;
}) {
  const [state, action, pending] = useActionState(submitSuggestion, {
    status: "idle",
  } as SuggestionState);
  const field =
    "border-input bg-background w-full rounded-lg border px-3 py-2 text-sm outline-none";

  return (
    <section aria-labelledby="sugestao" className="mt-10">
      <details className="rounded-lg border p-4">
        <summary className="cursor-pointer font-semibold">
          <h2 id="sugestao" className="inline text-base">
            {labels.title}
          </h2>
        </summary>
        <p className="text-muted-foreground mt-2 text-sm">{labels.intro}</p>
        {state.status === "ok" ? (
          <p role="status" className="mt-4 text-sm font-medium">
            {labels.ok}
          </p>
        ) : (
          <form action={action} className="mt-4 space-y-3">
            <input type="hidden" name="appId" value={appId} />
            <input type="hidden" name="lang" value={lang} />
            <label className="block text-sm">
              {labels.achievement}
              <select name="achievementId" className={`${field} mt-1`}>
                <option value="">{labels.general}</option>
                {achievements.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              {labels.body}
              <textarea
                name="body"
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                placeholder={labels.placeholder}
                className={`${field} mt-1`}
              />
            </label>
            {state.status === "error" && (
              <p role="alert" className="text-destructive text-sm">
                {labels.errors[state.reason]}{" "}
                {state.reason === "login" && (
                  // Link comum: a rota redireciona para a Steam.
                  // eslint-disable-next-line @next/next/no-html-link-for-pages
                  <a href="/auth/steam" className="underline">
                    {labels.signIn}
                  </a>
                )}
              </p>
            )}
            <Button type="submit" disabled={pending}>
              {pending ? labels.sending : labels.send}
            </Button>
          </form>
        )}
      </details>
    </section>
  );
}
