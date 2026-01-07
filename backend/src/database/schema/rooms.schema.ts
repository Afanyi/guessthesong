import { pgTable, uuid, pgEnum, integer, unique, varchar, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

import { commonSchema } from "./common.schema";
import { participant } from "./room_players.schema";
import { user } from "./user.schema";

export const statusEnum = pgEnum("room_status", ["open", "closed", "running", "preparing"]);
export const categoryEnum = pgEnum("room_category", [
    "Pop",
    "Hip-Hop",
    "Rock",
    "R&B",
    "Country",
    "German",
]);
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
        category: categoryEnum().notNull(),
        roundDurationSeconds: integer("round_duration_seconds").notNull().default(60),
    },
    (table) => ({
        unq_room_code: unique().on(table.roomCode),
        host_user: index("room_user_id_idx").on(table.hostUserId),
    })
);

export const eventRelations = relations(room, ({ one, many }) => ({
    user: one(user, {
        fields: [room.hostUserId],
        references: [user.id],
    }),

    participants: many(participant),
}));
