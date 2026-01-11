CREATE TYPE "public"."room_category" AS ENUM('Pop', 'Hip-Hop', 'Rock', 'R&B', 'Country', 'German');--> statement-breakpoint
CREATE TYPE "public"."room_status" AS ENUM('open', 'closed', 'running', 'preparing');--> statement-breakpoint
CREATE TABLE "achievements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"code" varchar(64) NOT NULL,
	"name" varchar(128) NOT NULL,
	"description" varchar(512),
	"icon" varchar(256),
	"points" integer DEFAULT 0 NOT NULL,
	"metric" varchar(32) NOT NULL,
	"threshold" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guesses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"round_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"guess_text" varchar(512) NOT NULL,
	"normalized_guess_text" varchar(512),
	"is_correct" boolean DEFAULT false NOT NULL,
	"guessed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"time_ms" integer,
	"points" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "guesses_round_user_unique" UNIQUE("round_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "room" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"host_user_id" uuid NOT NULL,
	"name" varchar(128) NOT NULL,
	"room_code" integer NOT NULL,
	"pin" integer NOT NULL,
	"room_status" "room_status" DEFAULT 'open' NOT NULL,
	"round_count" integer DEFAULT 10 NOT NULL,
	"category" "room_category" NOT NULL,
	"round_duration_seconds" integer DEFAULT 60 NOT NULL,
	CONSTRAINT "room_roomCode_unique" UNIQUE("room_code")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"username" varchar(256) NOT NULL,
	"email" varchar(256) NOT NULL,
	"password" varchar(256) NOT NULL,
	"games_won" integer DEFAULT 0 NOT NULL,
	"games_played" integer DEFAULT 0 NOT NULL,
	"total_score" integer DEFAULT 0 NOT NULL,
	"avatar_style" varchar(64) DEFAULT 'adventurer' NOT NULL,
	"avatar_seed" varchar(128) DEFAULT gen_random_uuid() NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "room_players" (
	"room_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"score" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "room_players_room_user_unique" UNIQUE("room_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "rounds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"room_id" uuid NOT NULL,
	"round_number" integer NOT NULL,
	"song_id" uuid NOT NULL,
	CONSTRAINT "rounds_room_round_number_unique" UNIQUE("room_id","round_number")
);
--> statement-breakpoint
CREATE TABLE "songs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"external_id" varchar(128) NOT NULL,
	"source" varchar(32) NOT NULL,
	"title" varchar(256) NOT NULL,
	"artist" varchar(256) NOT NULL,
	"album" varchar(256),
	"category" "room_category" NOT NULL,
	"url" varchar(512),
	"playlist_external_id" varchar(128),
	"playlist_name" varchar(256),
	"track_number" integer,
	"duration_seconds" integer,
	CONSTRAINT "songs_external_source_unique" UNIQUE("external_id","source")
);
--> statement-breakpoint
CREATE TABLE "user_achievements" (
	"user_id" uuid NOT NULL,
	"achievement_id" uuid NOT NULL,
	"unlocked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "guesses" ADD CONSTRAINT "guesses_round_id_rounds_id_fk" FOREIGN KEY ("round_id") REFERENCES "public"."rounds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guesses" ADD CONSTRAINT "guesses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "room" ADD CONSTRAINT "room_host_user_id_users_id_fk" FOREIGN KEY ("host_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "room_players" ADD CONSTRAINT "room_players_room_id_room_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."room"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "room_players" ADD CONSTRAINT "room_players_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rounds" ADD CONSTRAINT "rounds_room_id_room_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."room"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rounds" ADD CONSTRAINT "rounds_song_id_songs_id_fk" FOREIGN KEY ("song_id") REFERENCES "public"."songs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_achievement_id_achievements_id_fk" FOREIGN KEY ("achievement_id") REFERENCES "public"."achievements"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "achievements_code_unique" ON "achievements" USING btree ("code");--> statement-breakpoint
CREATE INDEX "guesses_round_idx" ON "guesses" USING btree ("round_id");--> statement-breakpoint
CREATE INDEX "guesses_user_idx" ON "guesses" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "guesses_round_user_idx" ON "guesses" USING btree ("round_id","user_id");--> statement-breakpoint
CREATE INDEX "room_user_id_idx" ON "room" USING btree ("host_user_id");--> statement-breakpoint
CREATE INDEX "users_leaderboard_idx" ON "users" USING btree ("total_score","games_won","games_played");--> statement-breakpoint
CREATE INDEX "users_username_idx" ON "users" USING btree ("username");--> statement-breakpoint
CREATE INDEX "room_players_user_idx" ON "room_players" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "room_players_room_idx" ON "room_players" USING btree ("room_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_achievements_unique" ON "user_achievements" USING btree ("user_id","achievement_id");