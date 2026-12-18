"use server";

import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hasLocale } from "@/i18n/config";
import { requireUser } from "@/lib/auth/dal";
import { SESSION_COOKIE } from "@/lib/auth/cookie-config";
import { slugify } from "@/lib/games/slug";
import { syncUserLibrary } from "@/lib/sync/library";

const langOf = (form: FormData) => {
  const l = String(form.get("lang") ?? "");
  return hasLocale(l) ? l : "pt";
};

export async function syncNow(form: FormData) {
  const user = await requireUser();
  let status: string;
  try {
    status = (await syncUserLibrary(user.id)).status;
  } catch (err) {
    console.error("[sync] falhou", err);
    status = "failed";
  }
  // Da home, volta para a home (o painel mostra a hora do último sync).
  const back = form.get("from") === "home" ? "" : "/perfil";
  redirect(`/${langOf(form)}${back}?sync=${status}`);
}

/** Liga/desliga o perfil público; cria o handle na primeira vez. */
export async function setPublicProfile(form: FormData) {
  const user = await requireUser();
  const enable = form.get("enable") === "1";
  const [row] = await db
    .select({ handle: users.handle })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);
  let handle = row?.handle ?? null;
  if (enable && !handle) {
    const base = slugify(user.name).slice(0, 30) || "jogador";
    handle = base;
    for (let i = 0; i < 5; i++) {
      const [taken] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.handle, handle))
        .limit(1);
      if (!taken) break;
      handle = `${base}-${user.steamId.slice(-4 - i)}`;
    }
  }
  await db
    .update(users)
    .set({ publicProfile: enable, handle, updatedAt: new Date() })
    .where(eq(users.id, user.id));
  redirect(`/${langOf(form)}/conta`);
}

/** Apaga usuário (cascata: sessões, checklists, conquistas, biblioteca). */
export async function deleteAccount(form: FormData) {
  const user = await requireUser();
  if (form.get("confirm") !== "1") redirect(`/${langOf(form)}/conta`);
  await db.delete(users).where(eq(users.id, user.id));
  (await cookies()).delete(SESSION_COOKIE);
  redirect(`/${langOf(form)}`);
}
