ALTER TYPE "public"."game_status" ADD VALUE 'review' BEFORE 'published';--> statement-breakpoint
CREATE TABLE "edit_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" uuid,
	"app_id" integer,
	"action" text NOT NULL,
	"details" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "edit_log" ADD CONSTRAINT "edit_log_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "edit_log" ADD CONSTRAINT "edit_log_app_id_games_app_id_fk" FOREIGN KEY ("app_id") REFERENCES "public"."games"("app_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "edit_log_app_idx" ON "edit_log" USING btree ("app_id","created_at");