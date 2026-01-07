import { relations } from "drizzle-orm";
import { pgTable, uuid, unique, index, integer } from "drizzle-orm/pg-core";
import { room } from "./rooms.schema";
import { user } from "./user.schema";

export const participant = pgTable(
    "room_players",
    {
        roomId: uuid("room_id")
            .notNull()
            .references(() => room.id, { onDelete: "cascade" }),
        userId: uuid("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        score: integer().notNull().default(0),
    },
    (table) => ({
        uniqueRoomUser: unique("room_players_room_user_unique").on(table.roomId, table.userId),

        idxUser: index("room_players_user_idx").on(table.userId),
        idxRoom: index("room_players_room_idx").on(table.roomId),
    })
);

export const participantRelations = relations(participant, ({ one }) => ({
    user: one(user, {
        fields: [participant.userId],
        references: [user.id],
    }),

    room: one(room, {
        fields: [participant.roomId],
        references: [room.id],
    }),
}));
