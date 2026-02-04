import { pgTable, varchar, unique, uuid, pgEnum, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

import { commonSchema } from "./common.schema";

export const playlist = pgTable("playlists", {
    ...commonSchema,
    name: varchar("name", { length: 256 }).notNull(),
});

export const songs = pgTable("songs", {
    ...commonSchema,
    filename: varchar("filename", { length: 128 }).notNull(),
    title: varchar("title", { length: 256 }).notNull(),
    playlistId: uuid("playlist_id").notNull(),
});

export const playlistRelations = relations(playlist, ({ many }) => ({
    songs: many(songs),
}));

export const songsRelations = relations(songs, ({ one }) => ({
    playlist: one(playlist, {
        fields: [songs.playlistId],
        references: [playlist.id],
    }),
}));
