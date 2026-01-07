import { z } from "zod";
import { selectUserSchema } from "./user.validation";
export const selectUserAchievementSchema = z.object({
    userId: z.string(),
    achievementId: z.string(),
    unlockedAt: z.string(),
});

export const createUserAchievementSchema = z.object({
    userId: z.string(),
    achievementId: z.string(),
    unlockedAt: z.string().optional(),
});

export const userStatsSchema = selectUserSchema.pick({
    id: true,
    username: true,
    gamesWon: true,
    gamesPlayed: true,
    totalScore: true,
});

export const userAchievementItemSchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable().optional(),
    icon: z.string().nullable().optional(),
    points: z.number().int(),
    unlockedAt: z.string(),
});

export const userProfileResponseSchema = z.object({
    user: userStatsSchema,
    achievementPoints: z.number().int(),
    achievements: z.array(userAchievementItemSchema),
});

export const userAchievementsWrappedSchema = z.object({
    userAchievements: z.array(selectUserAchievementSchema),
});

export type UserProfileResponse = z.infer<typeof userProfileResponseSchema>;

export type DbUserAchievement = z.infer<typeof selectUserAchievementSchema>;
export type CreateUserAchievement = z.infer<typeof createUserAchievementSchema>;
