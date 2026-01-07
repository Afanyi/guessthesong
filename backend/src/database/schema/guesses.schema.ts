import { relations } from "drizzle-orm";
import {
    pgTable,
    varchar,
    index,
    uuid,
    boolean,
    integer,
    unique,
    timestamp,
} from "drizzle-orm/pg-core";

import { round } from "./round.schema";
import { user } from "./user.schema";
import { commonSchema } from "./common.schema";

export const guess = pgTable(
    "guesses",
    {
        ...commonSchema,

        roundId: uuid("round_id")
            .notNull()
            .references(() => round.id, { onDelete: "cascade" }),

        userId: uuid("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),

        guessText: varchar("guess_text", { length: 512 }).notNull(),
        normalizedGuessText: varchar("normalized_guess_text", { length: 512 }),

        isCorrect: boolean("is_correct").notNull().default(false),

        guessedAt: timestamp("guessed_at", { withTimezone: true }).notNull().defaultNow(),

        timeMs: integer("time_ms"),

        points: integer("points").notNull().default(0),
    },
    (table) => ({
        roundIdx: index("guesses_round_idx").on(table.roundId),
        userIdx: index("guesses_user_idx").on(table.userId),
        roundUserIdx: index("guesses_round_user_idx").on(table.roundId, table.userId),

        uniqueRoundUser: unique("guesses_round_user_unique").on(table.roundId, table.userId),
    })
);

export const guessRelations = relations(guess, ({ one }) => ({
    round: one(round, {
        fields: [guess.roundId],
        references: [round.id],
    }),
    user: one(user, {
        fields: [guess.userId],
        references: [user.id],
    }),
}));
