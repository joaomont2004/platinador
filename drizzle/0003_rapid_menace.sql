CREATE TABLE "steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"app_id" integer NOT NULL,
	"position" integer NOT NULL,
	"title_pt" text NOT NULL,
	"title_en" text NOT NULL,
	"body_pt" text DEFAULT '' NOT NULL,
	"body_en" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "achievements" ADD COLUMN "tip_pt" text;--> statement-breakpoint
ALTER TABLE "achievements" ADD COLUMN "tip_en" text;--> statement-breakpoint
ALTER TABLE "games" ADD COLUMN "difficulty" integer;--> statement-breakpoint
ALTER TABLE "games" ADD COLUMN "hours" integer;--> statement-breakpoint
ALTER TABLE "games" ADD COLUMN "playthroughs" integer;--> statement-breakpoint
ALTER TABLE "games" ADD COLUMN "has_online" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "games" ADD COLUMN "has_missable" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "games" ADD COLUMN "summary_pt" text;--> statement-breakpoint
ALTER TABLE "games" ADD COLUMN "summary_en" text;--> statement-breakpoint
ALTER TABLE "steps" ADD CONSTRAINT "steps_app_id_games_app_id_fk" FOREIGN KEY ("app_id") REFERENCES "public"."games"("app_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "steps_app_position_idx" ON "steps" USING btree ("app_id","position");--> statement-breakpoint
ALTER TABLE "games" ADD CONSTRAINT "games_difficulty_range" CHECK ("games"."difficulty" is null or "games"."difficulty" between 1 and 10);