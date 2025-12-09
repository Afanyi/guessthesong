// game-backend/src/db/schema/songs.schema.ts (Pfad ggf. anpassen)

import { relations } from 'drizzle-orm';
import {
    pgTable,
    varchar,
    unique,
    integer,
} from 'drizzle-orm/pg-core';
import { commonSchema } from './common.schema';

export const songs = pgTable(
    'songs',
    {
        ...commonSchema,
        // ID from the external API, e.g. Spotify track ID, YouTube video ID...
        externalId: varchar('external_id', { length: 128 }).notNull(),

        // Which service this ID belongs to: 'spotify', 'youtube', ...
        source: varchar('source', { length: 32 }).notNull(),

        title: varchar('title', { length: 256 }).notNull(),
        artist: varchar('artist', { length: 256 }).notNull(),
        album: varchar('album', { length: 256 }),

        // NEW: generic URL to the song on the external service
        url: varchar('url', { length: 512 }),

        // NEW: optional playlist info (used for YouTube playlists etc.)
        playlistExternalId: varchar('playlist_external_id', {
            length: 128,
        }),
        playlistName: varchar('playlist_name', { length: 256 }),
        trackNumber: integer('track_number'),

        // Optional: duration in seconds (kannst du später befüllen, wenn du willst)
        durationSeconds: integer('duration_seconds'),
    },
    (table) => ({
        externalSourceUnique: unique(
            'songs_external_source_unique',
        ).on(table.externalId, table.source),
    }),
);

export const songsRelations = relations(songs, ({ many }) => ({}));
