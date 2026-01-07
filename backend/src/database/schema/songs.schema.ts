import { relations } from "drizzle-orm";
import { pgTable, varchar, unique, uuid, pgEnum } from "drizzle-orm/pg-core";
import { commonSchema } from "./common.schema";

export const songsCategoryEnum = pgEnum("room_category", [
    "Pop",
    "Hip-Hop",
    "Rock",
    "R&B",
    "Country",
    "German",
]);

export const songs = pgTable(
    "songs",
    {
        ...commonSchema,
        // ID from the external API, e.g. Spotify track ID, YouTube video ID...
        externalId: varchar("external_id", { length: 128 }).notNull(),

        // Which service this ID belongs to: 'spotify', 'youtube', ...
        source: varchar("source", { length: 32 }).notNull(),

        title: varchar("title", { length: 256 }).notNull(),
        artist: varchar("artist", { length: 256 }).notNull(),
        album: varchar("album", { length: 256 }),
        category: songsCategoryEnum().notNull(),
    },
    (table) => ({
        externalSourceUnique: unique("songs_external_source_unique").on(
            table.externalId,
            table.source
        ),
    })
);

export const songsRelations = relations(songs, ({ many }) => ({}));
