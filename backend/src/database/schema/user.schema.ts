import { relations } from "drizzle-orm";
import { pgTable, varchar, unique, integer, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

import { commonSchema } from "./common.schema";
import { userAchievement } from "./user_achievement.schema";

export const user = pgTable(
    "users",
    {
        ...commonSchema,
        username: varchar("username", { length: 256 }).notNull(),
        email: varchar("email", { length: 256 }).notNull(),
        password: varchar("password", { length: 256 }).notNull(),
        gamesWon: integer("games_won").notNull().default(0),
        gamesPlayed: integer("games_played").notNull().default(0),
        totalScore: integer("total_score").notNull().default(0),

        avatarStyle: varchar("avatar_style", { length: 64 }).notNull().default("adventurer"),
        avatarSeed: varchar("avatar_seed", { length: 128 })
            .notNull()
            .default(sql`gen_random_uuid()`),
    },
    (table) => ({
        username: unique().on(table.username),
        email: unique("users_email_unique").on(table.email),

        leaderboardIdx: index("users_leaderboard_idx").on(
            table.totalScore,
            table.gamesWon,
            table.gamesPlayed
        ),

        usernameIdx: index("users_username_idx").on(table.username),
    })
);

export const userRelations = relations(user, ({ many }) => ({
    achievements: many(userAchievement),
}));
