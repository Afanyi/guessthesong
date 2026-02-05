import { pgTable, uuid, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./user.schema";
import { achievement } from "./achievement.schema";
import { relations } from "drizzle-orm";

export const userAchievement = pgTable(
    "user_achievements",
    {
        userId: uuid("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        achievementId: uuid("achievement_id")
            .notNull()
            .references(() => achievement.id, { onDelete: "cascade" }),
        unlockedAt: timestamp("unlocked_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => ({
        oneUnlockPerUser: uniqueIndex("user_achievements_unique").on(t.userId, t.achievementId),
    })
);

export const userAchievementRelations = relations(userAchievement, ({ one }) => ({
    user: one(user, {
        fields: [userAchievement.userId],
        references: [user.id],
        relationName: "userToUserAchievement",
    }),
    achievement: one(achievement, {
        fields: [userAchievement.achievementId],
        references: [achievement.id],
        relationName: "achievementToUserAchievement",
    }),
}));
