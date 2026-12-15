import { z } from "zod";

/** Campos do formulário "sugerir correção" (validados no servidor). */
export const suggestionInput = z.object({
  appId: z.coerce.number().int().positive(),
  lang: z.enum(["pt", "en"]),
  achievementId: z
    .union([z.literal(""), z.coerce.number().int().positive()])
    .transform((v) => (v === "" ? null : v)),
  body: z
    .string()
    .trim()
    .min(10)
    .max(2000)
    // Sem links: evita spam e não vira vitrine de SEO de terceiros.
    .refine((s) => !/https?:\/\/|www\./i.test(s), "no-links"),
});

export type SuggestionInput = z.infer<typeof suggestionInput>;

export type SuggestionState =
  | { status: "idle" }
  | { status: "ok" }
  | {
      status: "error";
      reason: "login" | "invalid" | "links" | "rate" | "failed";
    };

export function parseSuggestion(form: FormData) {
  return suggestionInput.safeParse({
    appId: form.get("appId"),
    lang: form.get("lang"),
    achievementId: form.get("achievementId") ?? "",
    body: form.get("body") ?? "",
  });
}
