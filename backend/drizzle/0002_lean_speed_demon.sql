ALTER TABLE "achievements" ADD COLUMN "metric" varchar(32) NOT NULL;--> statement-breakpoint
ALTER TABLE "achievements" ADD COLUMN "threshold" integer NOT NULL;