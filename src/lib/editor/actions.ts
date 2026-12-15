"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import {
  achievements,
  achievementTag,
  achievementTags,
  editLog,
  games,
  items,
  sources,
  sourceKind,
  steps,
} from "@/db/schema";
import { requireRole } from "@/lib/auth/dal";
import { rateLimit } from "@/lib/security/rate-limit";
import { refreshCommunityGuides } from "@/lib/games/community";
import { importGame } from "@/lib/games/import";
import { gameTag, PUBLISHED_TAG } from "@/lib/games/queries";
import { parseItemsInput } from "./items-input";
import { canPublish, qualityChecks } from "./quality";

const EDITOR = "/pt/editor";
const gamePath = (appId: number, msg?: string) =>
  `${EDITOR}/${appId}${msg ? `?msg=${encodeURIComponent(msg)}` : ""}`;

/** Exige papel de editor e limita a 60 ações/min por conta. */
async function editor() {
  const user = await requireRole("editor");
  if (!(await rateLimit(`editor:${user.id}`, 60, 60))) {
    throw new Error("Muitas ações seguidas. Espere um minuto.");
  }
  return user;
}

async function log(
  userId: string,
  appId: number,
  action: string,
  details?: unknown,
) {
  await db.insert(editLog).values({ userId, appId, action, details });
}

function refresh(appId: number) {
  revalidateTag(gameTag(appId), "max");
  revalidateTag(PUBLISHED_TAG, "max");
}

const str = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? "").trim();
  return v === "" ? null : v;
};
const int = (f: FormData, k: string, min: number, max: number) => {
  const n = Number(f.get(k));
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};
/** Select de três estados: "yes" | "no" | "" (não informado). */
const tri = (f: FormData, k: string) => {
  const v = f.get(k);
  return v === "yes" ? true : v === "no" ? false : null;
};
const appIdOf = (f: FormData) => {
  const n = Number(f.get("appId"));
  if (!Number.isInteger(n) || n <= 0) throw new Error("appId inválido");
  return n;
};

export async function importGameAction(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  let msg: string;
  try {
    const r = await importGame(appId);
    await log(user.id, appId, "import", {
      total: r.total,
      added: r.added,
      removed: r.removed,
    });
    refresh(appId);
    msg = `${r.created ? "Importado" : "Atualizado"}: ${r.total} conquistas (${r.steamStatus})`;
  } catch (err) {
    redirect(
      `${EDITOR}?msg=${encodeURIComponent(`Falha ao importar ${appId}: ${(err as Error).message}`)}`,
    );
  }
  redirect(gamePath(appId, msg));
}

export async function saveSummary(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  const data = {
    difficulty: int(form, "difficulty", 1, 10),
    hours: int(form, "hours", 1, 5000),
    playthroughs: int(form, "playthroughs", 1, 50),
    hasOnline: form.get("hasOnline") === "on",
    hasMissable: form.get("hasMissable") === "on",
    difficultyAffects: tri(form, "difficultyAffects"),
    freeRoam: tri(form, "freeRoam"),
    summaryPt: str(form, "summaryPt"),
    summaryEn: str(form, "summaryEn"),
  };
  await db
    .update(games)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(games.appId, appId));
  await log(user.id, appId, "summary", data);
  refresh(appId);
  redirect(gamePath(appId, "Resumo salvo"));
}

const stepSchema = z.object({
  titlePt: z.string().trim().min(1).max(200),
  titleEn: z.string().trim().min(1).max(200),
  bodyPt: z.string().max(20000),
  bodyEn: z.string().max(20000),
});

/** Salva o roadmap inteiro (lista ordenada vinda do formulário). */
export async function saveSteps(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  const count = int(form, "count", 0, 200) ?? 0;
  const list: z.infer<typeof stepSchema>[] = [];
  for (let i = 0; i < count; i++) {
    if (form.get(`delete-${i}`) === "on") continue;
    const parsed = stepSchema.safeParse({
      titlePt: form.get(`titlePt-${i}`) ?? "",
      titleEn: form.get(`titleEn-${i}`) ?? "",
      bodyPt: form.get(`bodyPt-${i}`) ?? "",
      bodyEn: form.get(`bodyEn-${i}`) ?? "",
    });
    if (parsed.success) list.push(parsed.data);
  }
  await db.delete(steps).where(eq(steps.appId, appId));
  if (list.length) {
    await db
      .insert(steps)
      .values(list.map((s, i) => ({ ...s, appId, position: i + 1 })));
  }
  await log(user.id, appId, "steps", { count: list.length });
  refresh(appId);
  redirect(gamePath(appId, `Roadmap salvo (${list.length} etapas)`));
}

const TAGS = achievementTag.enumValues;

/** Tags e explicações de todas as conquistas de uma vez. */
export async function saveAchievements(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  const rows = await db
    .select({ id: achievements.id })
    .from(achievements)
    .where(eq(achievements.appId, appId));
  const ids = rows.map((r) => r.id);
  let changed = 0;
  for (const id of ids) {
    if (form.get(`present-${id}`) !== "1") continue; // não estava no form
    await db
      .update(achievements)
      .set({
        tipPt: str(form, `tipPt-${id}`),
        tipEn: str(form, `tipEn-${id}`),
        updatedAt: new Date(),
      })
      .where(and(eq(achievements.id, id), eq(achievements.appId, appId)));
    changed++;
  }
  const tagRows = ids.flatMap((id) =>
    TAGS.filter((t) => form.get(`tag-${id}-${t}`) === "on").map((tag) => ({
      achievementId: id,
      tag,
    })),
  );
  const present = ids.filter((id) => form.get(`present-${id}`) === "1");
  if (present.length) {
    await db
      .delete(achievementTags)
      .where(inArray(achievementTags.achievementId, present));
  }
  if (tagRows.length) await db.insert(achievementTags).values(tagRows);
  await log(user.id, appId, "achievements", {
    changed,
    tags: tagRows.length,
  });
  refresh(appId);
  redirect(gamePath(appId, `Conquistas salvas (${changed})`));
}

export async function importItems(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  const parsed = parseItemsInput(String(form.get("payload") ?? ""));
  if (!parsed.ok) {
    redirect(gamePath(appId, parsed.errors.slice(0, 3).join(" | ")));
  }
  const achRows = await db
    .select({ id: achievements.id, apiName: achievements.apiName })
    .from(achievements)
    .where(eq(achievements.appId, appId));
  const byApi = new Map(achRows.map((a) => [a.apiName, a.id]));
  const unknown = parsed.items
    .map((i) => i.achievement)
    .filter((a): a is string => !!a && !byApi.has(a));
  if (unknown.length) {
    redirect(
      gamePath(
        appId,
        `Conquista(s) desconhecida(s): ${[...new Set(unknown)].slice(0, 5).join(", ")}`,
      ),
    );
  }
  const replace = form.get("replace") === "on";
  if (replace) await db.delete(items).where(eq(items.appId, appId));
  await db.insert(items).values(
    parsed.items.map((i, idx) => ({
      appId,
      achievementId: i.achievement ? (byApi.get(i.achievement) ?? null) : null,
      namePt: i.namePt,
      nameEn: i.nameEn,
      locationPt: i.locationPt ?? null,
      locationEn: i.locationEn ?? null,
      chapter: i.chapter ?? null,
      missable: i.missable,
      position: idx + 1,
    })),
  );
  await log(user.id, appId, "items", {
    imported: parsed.items.length,
    replace,
  });
  refresh(appId);
  redirect(gamePath(appId, `${parsed.items.length} itens importados`));
}

export async function deleteItem(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  const id = int(form, "itemId", 1, 2 ** 31 - 1);
  if (id) {
    await db.delete(items).where(and(eq(items.id, id), eq(items.appId, appId)));
    await log(user.id, appId, "item-delete", { id });
    refresh(appId);
  }
  redirect(gamePath(appId, "Item removido"));
}

/**
 * Liga/desliga o destaque na home. Os destacados aparecem primeiro (o mais
 * recente antes) e o resto das 6 vagas fica com os publicados recentes.
 */
export async function setFeatured(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  const featured = form.get("featured") === "1";
  await db
    .update(games)
    .set({ featuredAt: featured ? new Date() : null })
    .where(and(eq(games.appId, appId), eq(games.status, "published")));
  await log(user.id, appId, "featured", { featured });
  revalidateTag(PUBLISHED_TAG, "max");
  redirect(
    `${EDITOR}?msg=${encodeURIComponent(featured ? "Destacado na home" : "Destaque removido")}`,
  );
}

/** rascunho → revisão → publicado (publicar exige o checklist completo). */
export async function setStatus(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  const status = z
    .enum(["draft", "review", "published"])
    .parse(form.get("status"));
  if (status === "published") {
    const [g] = await db
      .select()
      .from(games)
      .where(eq(games.appId, appId))
      .limit(1);
    const [ach, st] = await Promise.all([
      db
        .select({ tipPt: achievements.tipPt, tipEn: achievements.tipEn })
        .from(achievements)
        .where(eq(achievements.appId, appId)),
      db.select({ id: steps.id }).from(steps).where(eq(steps.appId, appId)),
    ]);
    const src = await db
      .select({ id: sources.id })
      .from(sources)
      .where(eq(sources.appId, appId));
    const checks = qualityChecks({
      ...g!,
      steps: st.length,
      sources: src.length,
      achievements: ach,
    });
    if (!g || !canPublish(checks)) {
      redirect(gamePath(appId, "Checklist de qualidade incompleto"));
    }
  }
  await db
    .update(games)
    .set({
      status,
      ...(status === "published" ? { needsReview: false } : {}),
      updatedAt: new Date(),
    })
    .where(eq(games.appId, appId));
  await log(user.id, appId, "status", { status });
  refresh(appId);
  redirect(gamePath(appId, `Status: ${status}`));
}

const sourceSchema = z.object({
  kind: z.enum(sourceKind.enumValues),
  url: z
    .string()
    .trim()
    .url()
    .refine((u) => /^https?:\/\//.test(u), "só http(s)"),
  title: z.string().trim().max(300).optional(),
  author: z.string().trim().max(300).optional(),
  license: z.string().trim().max(100).optional(),
});

export async function addSource(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  const parsed = sourceSchema.safeParse({
    kind: form.get("kind"),
    url: form.get("url"),
    title: str(form, "title") ?? undefined,
    author: str(form, "author") ?? undefined,
    license: str(form, "license") ?? undefined,
  });
  if (!parsed.success)
    redirect(gamePath(appId, "Fonte inválida (confira a URL)"));
  await db.insert(sources).values({
    appId,
    ...parsed.data,
    adapted: form.get("adapted") === "on",
  });
  await log(user.id, appId, "source-add", { url: parsed.data.url });
  refresh(appId);
  redirect(gamePath(appId, "Fonte adicionada"));
}

export async function deleteSource(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  const id = int(form, "sourceId", 1, 2 ** 31 - 1);
  if (id) {
    await db
      .delete(sources)
      .where(and(eq(sources.id, id), eq(sources.appId, appId)));
    await log(user.id, appId, "source-delete", { id });
    refresh(appId);
  }
  redirect(gamePath(appId, "Fonte removida"));
}

export async function refreshGuidesAction(form: FormData) {
  const user = await editor();
  const appId = appIdOf(form);
  let n = 0;
  try {
    n = await refreshCommunityGuides(appId);
  } catch (err) {
    redirect(
      gamePath(appId, `Falha ao buscar guias: ${(err as Error).message}`),
    );
  }
  await log(user.id, appId, "community-guides", { count: n });
  refresh(appId);
  redirect(gamePath(appId, `${n} guias da comunidade atualizados`));
}
