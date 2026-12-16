import { sql } from "drizzle-orm";
import {
  bigint,
  jsonb,
  boolean,
  check,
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
  /** Endereço do perfil público (/u/<handle>); criado ao ligar o perfil. */
  handle: text("handle").unique(),
  /** Último sync com a Steam (cooldown de 10 min). */
  steamSyncedAt: timestamp("steam_synced_at", { withTimezone: true }),
  /** "Detalhes de jogo" privados na Steam (detectado no sync). */
  steamProfilePrivate: boolean("steam_profile_private")
    .notNull()
    .default(false),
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
export const gameStatus = pgEnum("game_status", [
  "draft",
  "review",
  "published",
]);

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
    // Resumo editorial (Fase 4); null = ainda não avaliado.
    difficulty: integer("difficulty"), // 1–10
    hours: integer("hours"), // horas estimadas para a platina
    playthroughs: integer("playthroughs"), // zeradas necessárias
    hasOnline: boolean("has_online").notNull().default(false),
    hasMissable: boolean("has_missable").notNull().default(false),
    /** A dificuldade escolhida afeta conquistas? null = não informado. */
    difficultyAffects: boolean("difficulty_affects"),
    /** Dá para voltar e fazer o que faltou depois do final? null = não informado. */
    freeRoam: boolean("free_roam"),
    summaryPt: text("summary_pt"),
    summaryEn: text("summary_en"),
    /** Conquistas novas (DLC/update) apareceram desde a última revisão. */
    needsReview: boolean("needs_review").notNull().default(false),
    /** Destacado na home pelo editor (mais recente primeiro); null = não. */
    featuredAt: timestamp("featured_at", { withTimezone: true }),
    /** IDs de gênero da loja Steam (ex.: "1" Ação, "3" RPG), p/ "parecidos". */
    genres: text("genres")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("games_slug_idx").on(t.slug),
    index("games_status_idx").on(t.status),
    check(
      "games_difficulty_range",
      sql`${t.difficulty} is null or ${t.difficulty} between 1 and 10`,
    ),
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
    /** Explicação própria (texto do guia), por idioma. */
    tipPt: text("tip_pt"),
    tipEn: text("tip_en"),
    /** Saiu do schema da Steam; mantemos a linha para não quebrar progresso. */
    removedAt: timestamp("removed_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex("achievements_app_api_idx").on(t.appId, t.apiName)],
);

/** Etapas do roadmap de platina de um jogo. */
export const steps = pgTable(
  "steps",
  {
    id: serial("id").primaryKey(),
    appId: integer("app_id")
      .notNull()
      .references(() => games.appId, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    titlePt: text("title_pt").notNull(),
    titleEn: text("title_en").notNull(),
    bodyPt: text("body_pt").notNull().default(""),
    bodyEn: text("body_en").notNull().default(""),
    ...timestamps,
  },
  (t) => [uniqueIndex("steps_app_position_idx").on(t.appId, t.position)],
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
    /** Ex.: "CC BY-SA 3.0". Wikis Fandom/wiki.gg costumam ser CC BY-SA. */
    license: text("license"),
    /** Trechos do guia foram adaptados desta fonte (exige mesma licença). */
    adapted: boolean("adapted").notNull().default(false),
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
export type Step = typeof steps.$inferSelect;
export type AchievementTagValue = (typeof achievementTag.enumValues)[number];

// ---------------------------------------------------------------------------
// Fase 5: checklists e progresso do usuário

/** Item marcável do checklist (coletável, chefe, etapa de uma conquista...). */
export const items = pgTable(
  "items",
  {
    id: serial("id").primaryKey(),
    appId: integer("app_id")
      .notNull()
      .references(() => games.appId, { onDelete: "cascade" }),
    /** Conquista à qual o item conta (barra de progresso por conquista). */
    achievementId: integer("achievement_id").references(() => achievements.id, {
      onDelete: "set null",
    }),
    namePt: text("name_pt").notNull(),
    nameEn: text("name_en").notNull(),
    locationPt: text("location_pt"),
    locationEn: text("location_en"),
    chapter: text("chapter"),
    missable: boolean("missable").notNull().default(false),
    position: integer("position").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index("items_app_idx").on(t.appId),
    index("items_achievement_idx").on(t.achievementId),
  ],
);

export const userItems = pgTable(
  "user_items",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    checkedAt: timestamp("checked_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.itemId] })],
);

/** Rate limit de janela fixa (reserva quando não há Redis). */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull().default(0),
});

export type Item = typeof items.$inferSelect;

// ---------------------------------------------------------------------------
// Fase 6: sync com a Steam

/** Conquistas desbloqueadas na Steam (só de jogos que temos no banco). */
export const userAchievements = pgTable(
  "user_achievements",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    achievementId: integer("achievement_id")
      .notNull()
      .references(() => achievements.id, { onDelete: "cascade" }),
    unlockedAt: timestamp("unlocked_at", { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.achievementId] })],
);

/** Biblioteca do usuário (GetOwnedGames) com o resumo de conquistas. */
export const userGames = pgTable(
  "user_games",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    appId: integer("app_id").notNull(),
    name: text("name").notNull(),
    playtimeMinutes: integer("playtime_minutes").notNull().default(0),
    iconHash: text("icon_hash"),
    /** null = não consultado neste sync (jogo pouco jogado, sem guia). */
    unlocked: integer("unlocked"),
    total: integer("total"),
    syncedAt: timestamp("synced_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.appId] })],
);

// ---------------------------------------------------------------------------
// Fase 7: histórico do painel de editor

export const editLog = pgTable(
  "edit_log",
  {
    id: serial("id").primaryKey(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    appId: integer("app_id").references(() => games.appId, {
      onDelete: "cascade",
    }),
    /** Ex.: import, summary, tags, items, steps, tips, status. */
    action: text("action").notNull(),
    details: jsonb("details"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("edit_log_app_idx").on(t.appId, t.createdAt)],
);

// ---------------------------------------------------------------------------
// Fase 8: guias da comunidade (só metadados, nunca o conteúdo)

export const communityGuides = pgTable(
  "community_guides",
  {
    publishedFileId: text("published_file_id").primaryKey(),
    appId: integer("app_id")
      .notNull()
      .references(() => games.appId, { onDelete: "cascade" }),
    title: text("title").notNull(),
    authorSteamId: text("author_steam_id"),
    authorName: text("author_name"),
    /** Nota da Steam (0–1) e total de votos. */
    score: real("score"),
    votes: integer("votes"),
    rank: integer("rank").notNull().default(0),
    fetchedAt: timestamp("fetched_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("community_guides_app_idx").on(t.appId, t.rank)],
);

// ---------------------------------------------------------------------------
// Pós-lançamento: sugestões de correção da comunidade (fila de moderação)

export const suggestionStatus = pgEnum("suggestion_status", [
  "open",
  "accepted",
  "rejected",
]);

export const suggestions = pgTable(
  "suggestions",
  {
    id: serial("id").primaryKey(),
    appId: integer("app_id")
      .notNull()
      .references(() => games.appId, { onDelete: "cascade" }),
    /** Conquista citada (opcional); some se a conquista for apagada. */
    achievementId: integer("achievement_id").references(() => achievements.id, {
      onDelete: "set null",
    }),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    lang: text("lang").notNull(),
    body: text("body").notNull(),
    status: suggestionStatus("status").notNull().default("open"),
    resolvedBy: uuid("resolved_by").references(() => users.id, {
      onDelete: "set null",
    }),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("suggestions_status_idx").on(t.status, t.createdAt),
    index("suggestions_app_idx").on(t.appId),
    check(
      "suggestions_body_len",
      sql`char_length(${t.body}) between 10 and 2000`,
    ),
  ],
);

export type Suggestion = typeof suggestions.$inferSelect;
