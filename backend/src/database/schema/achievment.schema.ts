//TODO
//ADD class Achievement
//Connect it to user
//Aswell of Achievment <--> USer Relation Table

import { pgTable, varchar, integer, uniqueIndex } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

import { commonSchema } from "./common.schema";
import { userAchievement } from "./user_achievement.schema";

export const achievement = pgTable(
    "achievements",
    {
        ...commonSchema,
        code: varchar("code", { length: 64 }).notNull(), // e.g. "FIRST_WIN"
        name: varchar("name", { length: 128 }).notNull(),
        description: varchar("description", { length: 512 }),
        icon: varchar("icon", { length: 256 }), // emoji or URL
        points: integer("points").notNull().default(0),

        metric: varchar("metric", { length: 32 }).notNull(), // "wins" | "played" | "score"
        threshold: integer("threshold").notNull(),
    },
    (t) => ({
        codeUnique: uniqueIndex("achievements_code_unique").on(t.code),
    })
);

export const achievementRelations = relations(achievement, ({ many }) => ({
    users: many(userAchievement),
}));
