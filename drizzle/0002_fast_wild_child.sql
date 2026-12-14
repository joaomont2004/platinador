CREATE TYPE "public"."achievement_tag" AS ENUM('missable', 'online', 'grind', 'story', 'collectible', 'difficulty', 'dlc', 'bugged');--> statement-breakpoint
CREATE TYPE "public"."game_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "public"."source_kind" AS ENUM('steam_guide', 'wiki', 'video', 'other');--> statement-breakpoint
CREATE TYPE "public"."steam_status" AS ENUM('ok', 'removed_from_store', 'no_achievements', 'hidden_schema');--> statement-breakpoint
CREATE TABLE "achievement_tags" (
	"achievement_id" integer NOT NULL,
	"tag" "achievement_tag" NOT NULL,
	CONSTRAINT "achievement_tags_achievement_id_tag_pk" PRIMARY KEY("achievement_id","tag")
);
--> statement-breakpoint
CREATE TABLE "achievements" (
	"id" serial PRIMARY KEY NOT NULL,
	"app_id" integer NOT NULL,
	"api_name" text NOT NULL,
	"name_en" text NOT NULL,
	"name_pt" text,
	"description_en" text,
	"description_pt" text,
	"hidden" boolean DEFAULT false NOT NULL,
	"icon_url" text,
	"icon_gray_url" text,
	"global_percent" real,
	"removed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "games" (
	"app_id" integer PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name_en" text NOT NULL,
	"name_pt" text,
	"header_image_url" text,
	"status" "game_status" DEFAULT 'draft' NOT NULL,
	"steam_status" "steam_status" DEFAULT 'ok' NOT NULL,
	"achievement_count" integer DEFAULT 0 NOT NULL,
	"needs_review" boolean DEFAULT false NOT NULL,
	"last_synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"id" serial PRIMARY KEY NOT NULL,
	"app_id" integer NOT NULL,
	"kind" "source_kind" NOT NULL,
	"url" text NOT NULL,
	"title" text,
	"author" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "steam_api_usage" (
	"day" date PRIMARY KEY NOT NULL,
	"calls" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "achievement_tags" ADD CONSTRAINT "achievement_tags_achievement_id_achievements_id_fk" FOREIGN KEY ("achievement_id") REFERENCES "public"."achievements"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "achievements" ADD CONSTRAINT "achievements_app_id_games_app_id_fk" FOREIGN KEY ("app_id") REFERENCES "public"."games"("app_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sources" ADD CONSTRAINT "sources_app_id_games_app_id_fk" FOREIGN KEY ("app_id") REFERENCES "public"."games"("app_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "achievements_app_api_idx" ON "achievements" USING btree ("app_id","api_name");--> statement-breakpoint
CREATE UNIQUE INDEX "games_slug_idx" ON "games" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "games_status_idx" ON "games" USING btree ("status");--> statement-breakpoint
CREATE INDEX "sources_app_idx" ON "sources" USING btree ("app_id");