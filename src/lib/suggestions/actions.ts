"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { achievements, editLog, suggestions } from "@/db/schema";
import { getCurrentUser, requireRole } from "@/lib/auth/dal";
import { rateLimit } from "@/lib/security/rate-limit";
import { parseSuggestion, type SuggestionState } from "./input";

/** Envia uma sugestão de correção (exige login; 5 por hora por conta). */
export async function submitSuggestion(
  _prev: SuggestionState,
  form: FormData,
): Promise<SuggestionState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", reason: "login" };
  const parsed = parseSuggestion(form);
  if (!parsed.success) {
    const links = parsed.error.issues.some((i) => i.message === "no-links");
    return { status: "error", reason: links ? "links" : "invalid" };
  }
  if (!(await rateLimit(`suggest:${user.id}`, 5, 3600))) {
    return { status: "error", reason: "rate" };
  }
  const { appId, lang, achievementId, body } = parsed.data;
  try {
    // A conquista precisa ser do mesmo jogo; senão, ignora a referência.
    let achId: number | null = null;
    if (achievementId) {
      const [a] = await db
        .select({ id: achievements.id })
        .from(achievements)
        .where(
          and(
            eq(achievements.id, achievementId),
            eq(achievements.appId, appId),
          ),
        )
        .limit(1);
      achId = a?.id ?? null;
    }
    await db
      .insert(suggestions)
      .values({ appId, achievementId: achId, userId: user.id, lang, body });
    return { status: "ok" };
  } catch (err) {
    console.error("[suggestions] falhou", err);
    return { status: "error", reason: "failed" };
  }
}

/** Fecha uma sugestão na fila do editor (aceita ou recusada). */
export async function resolveSuggestion(form: FormData) {
  const user = await requireRole("editor");
  const id = Number(form.get("id"));
  const status = form.get("status");
  if (!Number.isInteger(id) || (status !== "accepted" && status !== "rejected"))
    return;
  const [row] = await db
    .update(suggestions)
    .set({ status, resolvedBy: user.id, resolvedAt: new Date() })
    .where(and(eq(suggestions.id, id), eq(suggestions.status, "open")))
    .returning({ appId: suggestions.appId });
  if (row) {
    await db.insert(editLog).values({
      userId: user.id,
      appId: row.appId,
      action: "suggestion",
      details: { id, status },
    });
  }
  revalidatePath("/[lang]/editor", "page");
}
