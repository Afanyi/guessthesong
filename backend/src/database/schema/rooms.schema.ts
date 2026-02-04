import { pgTable, uuid, pgEnum, integer, unique, varchar, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

import { commonSchema } from "./common.schema";
import { participant } from "./room_players.schema";
import { user } from "./user.schema";
import { playlist } from "./songs.schema";

export const statusEnum = pgEnum("room_status", ["open", "closed", "running", "preparing"]);
export const room = pgTable(
    "room",
    {
        ...commonSchema,
        hostUserId: uuid("host_user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),

        name: varchar("name", { length: 128 }).notNull(),

        roomCode: integer().notNull(),
        pin: integer().notNull(),
        roomStatus: statusEnum().notNull().default("open"),
        roundCount: integer("round_count").notNull().default(10),
        playlistId: uuid("playlist_id")
            .notNull()
            .references(() => playlist.id),
        roundDurationSeconds: integer("round_duration_seconds").notNull().default(60),
    },
    (table) => [unique().on(table.roomCode), index("room_user_id_idx").on(table.hostUserId)]
);

export const eventRelations = relations(room, ({ one, many }) => ({
    user: one(user, {
        fields: [room.hostUserId],
        references: [user.id],
    }),

    playlist: one(playlist, {
        fields: [room.playlistId],
        references: [playlist.id],
    }),

    participants: many(participant),
}));
