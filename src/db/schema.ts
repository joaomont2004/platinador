import {
  bigint,
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["user", "editor", "admin"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  steamId: bigint("steam_id", { mode: "bigint" }).notNull().unique(),
  name: text("name").notNull(),
  avatarUrl: text("avatar_url"),
  role: userRole("role").notNull().default("user"),
  publicProfile: boolean("public_profile").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const sessions = pgTable(
  "sessions",
  {
    // ID aleatório (gerado no servidor); o cookie guarda só este valor assinado.
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    userAgent: text("user_agent"),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)],
);

// Nonces do OpenID já usados (anti-replay). Linhas expiram em 10 min.
// Fase 2 pode trocar por Redis; a interface fica em lib/auth/nonce-store.ts.
export const openidNonces = pgTable(
  "openid_nonces",
  {
    nonce: text("nonce").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("openid_nonces_expires_at_idx").on(t.expiresAt)],
);

export type User = typeof users.$inferSelect;

// ---------------------------------------------------------------------------
// Fase 2: jogos e conquistas importados da Steam

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
};

/** Rascunho não aparece no site nem no sitemap; publicado entra no cron. */
export const gameStatus = pgEnum("game_status", ["draft", "published"]);

/** Situação do jogo do lado da Steam, detectada a cada importação. */
export const steamStatus = pgEnum("steam_status", [
  "ok",
  "removed_from_store",
  "no_achievements",
  "hidden_schema",
]);

export const games = pgTable(
  "games",
  {
    appId: integer("app_id").primaryKey(),
    slug: text("slug").notNull(),
    nameEn: text("name_en").notNull(),
    namePt: text("name_pt"),
    headerImageUrl: text("header_image_url"),
    status: gameStatus("status").notNull().default("draft"),
    steamStatus: steamStatus("steam_status").notNull().default("ok"),
    achievementCount: integer("achievement_count").notNull().default(0),
    /** Conquistas novas (DLC/update) apareceram desde a última revisão. */
    needsReview: boolean("needs_review").notNull().default(false),
    lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("games_slug_idx").on(t.slug),
    index("games_status_idx").on(t.status),
  ],
);

export const achievements = pgTable(
  "achievements",
  {
    id: serial("id").primaryKey(),
    appId: integer("app_id")
      .notNull()
      .references(() => games.appId, { onDelete: "cascade" }),
    /** Nome interno na Steam (ex.: STEELSOUL_COMPLETION). */
    apiName: text("api_name").notNull(),
    nameEn: text("name_en").notNull(),
    namePt: text("name_pt"),
    descriptionEn: text("description_en"),
    descriptionPt: text("description_pt"),
    hidden: boolean("hidden").notNull().default(false),
    /** URLs da CDN da Steam (não re-hospedamos os ícones). */
    iconUrl: text("icon_url"),
    iconGrayUrl: text("icon_gray_url"),
    globalPercent: real("global_percent"),
    /** Saiu do schema da Steam; mantemos a linha para não quebrar progresso. */
    removedAt: timestamp("removed_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex("achievements_app_api_idx").on(t.appId, t.apiName)],
);

export const achievementTag = pgEnum("achievement_tag", [
  "missable",
  "online",
  "grind",
  "story",
  "collectible",
  "difficulty",
  "dlc",
  "bugged",
]);

export const achievementTags = pgTable(
  "achievement_tags",
  {
    achievementId: integer("achievement_id")
      .notNull()
      .references(() => achievements.id, { onDelete: "cascade" }),
    tag: achievementTag("tag").notNull(),
  },
  (t) => [primaryKey({ columns: [t.achievementId, t.tag] })],
);

export const sourceKind = pgEnum("source_kind", [
  "steam_guide",
  "wiki",
  "video",
  "other",
]);

/** Fontes consultadas para escrever o guia (crédito e revisão). */
export const sources = pgTable(
  "sources",
  {
    id: serial("id").primaryKey(),
    appId: integer("app_id")
      .notNull()
      .references(() => games.appId, { onDelete: "cascade" }),
    kind: sourceKind("kind").notNull(),
    url: text("url").notNull(),
    title: text("title"),
    author: text("author"),
    ...timestamps,
  },
  (t) => [index("sources_app_idx").on(t.appId)],
);

/** Contador diário de chamadas à Steam Web API (reserva quando não há Redis). */
export const steamApiUsage = pgTable("steam_api_usage", {
  day: date("day").primaryKey(),
  calls: integer("calls").notNull().default(0),
});

export type Game = typeof games.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
