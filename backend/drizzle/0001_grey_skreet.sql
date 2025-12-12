ALTER TABLE "songs" ADD COLUMN "url" varchar(512);--> statement-breakpoint
ALTER TABLE "songs" ADD COLUMN "playlist_external_id" varchar(128);--> statement-breakpoint
ALTER TABLE "songs" ADD COLUMN "playlist_name" varchar(256);--> statement-breakpoint
ALTER TABLE "songs" ADD COLUMN "track_number" integer;--> statement-breakpoint
ALTER TABLE "songs" ADD COLUMN "duration_seconds" integer;