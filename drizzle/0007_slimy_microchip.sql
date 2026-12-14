CREATE TABLE "community_guides" (
	"published_file_id" text PRIMARY KEY NOT NULL,
	"app_id" integer NOT NULL,
	"title" text NOT NULL,
	"author_steam_id" text,
	"author_name" text,
	"score" real,
	"votes" integer,
	"rank" integer DEFAULT 0 NOT NULL,
	"fetched_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sources" ADD COLUMN "license" text;--> statement-breakpoint
ALTER TABLE "sources" ADD COLUMN "adapted" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "community_guides" ADD CONSTRAINT "community_guides_app_id_games_app_id_fk" FOREIGN KEY ("app_id") REFERENCES "public"."games"("app_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "community_guides_app_idx" ON "community_guides" USING btree ("app_id","rank");