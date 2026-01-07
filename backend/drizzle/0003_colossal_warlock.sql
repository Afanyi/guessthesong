CREATE TYPE "public"."room_category" AS ENUM('Pop', 'Hip-Hop', 'Rock', 'R&B', 'Country', 'German');--> statement-breakpoint
ALTER TABLE "rounds" ALTER COLUMN "song_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "guesses" ADD COLUMN "guessed_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "guesses" ADD COLUMN "time_ms" integer;--> statement-breakpoint
ALTER TABLE "guesses" ADD COLUMN "points" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "room" ADD COLUMN "category" "room_category" NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "avatar_style" varchar(64) DEFAULT 'fun-emoji' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "avatar_seed" varchar(128) NOT NULL;--> statement-breakpoint
ALTER TABLE "songs" ADD COLUMN "category" "room_category" NOT NULL;--> statement-breakpoint
ALTER TABLE "guesses" ADD CONSTRAINT "guesses_round_user_unique" UNIQUE("round_id","user_id");