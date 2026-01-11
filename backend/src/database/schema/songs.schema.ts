import { pgTable, varchar, unique, uuid, pgEnum, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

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

        // ========= Youtube-specific fields ========= //
        // generic URL to the song on the external service
        url: varchar("url", { length: 512 }),

        // optional playlist info (used for YouTube playlists etc.)
        playlistExternalId: varchar("playlist_external_id", {
            length: 128,
        }),
        playlistName: varchar("playlist_name", { length: 256 }),
        trackNumber: integer("track_number"),
        // Optional: duration in seconds
        durationSeconds: integer("duration_seconds"),
    },
    (table) => ({
        externalSourceUnique: unique("songs_external_source_unique").on(
            table.externalId,
            table.source
        ),
    })
);

export const songsRelations = relations(songs, ({ many }) => ({}));
