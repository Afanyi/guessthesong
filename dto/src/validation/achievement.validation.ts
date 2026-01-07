import { z } from "zod";

export const achievementMetricSchema = z.enum(["wins", "played", "score"]);

export const selectAchievementSchema = z.object({
    id: z.string(),

    code: z.string().min(1).max(64), // e.g. "FIRST_WIN"
    name: z.string().min(1).max(128),
    description: z.string().max(512).optional(),
    icon: z.string().max(256).optional(), // emoji or URL
    points: z.number().int(),

    metric: achievementMetricSchema,
    threshold: z.number().int().nonnegative(),

    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
});

export const createAchievementSchema = z.object({
    code: z.string().min(1).max(64),
    name: z.string().min(1).max(128),
    description: z.string().max(512).optional(),
    icon: z.string().max(256).optional(),
    points: z.number().int().optional(), // defaults to 0 in DB

    metric: achievementMetricSchema,
    threshold: z.number().int().nonnegative(),
});

export const updateAchievementSchema = z.object({
    name: z.string().min(1).max(128).optional(),
    description: z.string().max(512).optional(),
    icon: z.string().max(256).optional(),
    points: z.number().int().optional(),
    metric: achievementMetricSchema,
    threshold: z.number().int().nonnegative(),
});

export const achievementsWrappedSchema = z.object({
    achievements: z.array(selectAchievementSchema),
});

export type DbAchievement = z.infer<typeof selectAchievementSchema>;
export type CreateAchievement = z.infer<typeof createAchievementSchema>;
export type UpdateAchievement = z.infer<typeof updateAchievementSchema>;
