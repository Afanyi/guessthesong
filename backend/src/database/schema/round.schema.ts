import { relations } from "drizzle-orm";
import { pgTable, varchar, unique, uuid, integer } from "drizzle-orm/pg-core";
import { room } from "./rooms.schema";
import { songs } from "./songs.schema";
import { guess } from "./guesses.schema";
import { commonSchema } from "./common.schema";

export const round = pgTable(
    "rounds",
    {
        ...commonSchema,
        roomId: uuid("room_id")
            .notNull()
            .references(() => room.id, { onDelete: "cascade" }),
        roundNumber: integer("round_number").notNull(),
        songId: uuid("song_id")
            .notNull()
            .references(() => songs.id, { onDelete: "set null" }),
        // Scores Player
    },
    (table) => ({
        roomRoundNumberUnique: unique("rounds_room_round_number_unique").on(
            table.roomId,
            table.roundNumber
        ),
    })
);

export const roundRelations = relations(round, ({ one, many }) => ({
    room: one(room, {
        fields: [round.roomId],
        references: [room.id],
    }),

    songs: one(songs, {
        fields: [round.songId],
        references: [songs.id],
    }),

    guesses: many(guess),
}));
