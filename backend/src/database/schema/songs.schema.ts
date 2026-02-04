import { pgTable, varchar, unique, uuid, pgEnum, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

import { commonSchema } from "./common.schema";

export const playlist = pgTable("playlists", {
    ...commonSchema,
    name: varchar("name", { length: 256 }).notNull(),
});

export const song = pgTable("song", {
    ...commonSchema,
    filename: varchar("filename", { length: 128 }).notNull(),
    title: varchar("title", { length: 256 }).notNull(),
    playlistId: uuid("playlist_id")
        .notNull()
        .references(() => playlist.id, { onDelete: "cascade" }),
});

export const playlistRelations = relations(playlist, ({ many }) => ({
    songs: many(song),
}));

export const songsRelations = relations(song, ({ one }) => ({
    playlist: one(playlist, {
        fields: [song.playlistId],
        references: [playlist.id],
    }),
}));
