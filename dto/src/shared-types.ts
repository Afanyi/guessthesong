import { z } from "zod";

// Playlist item
export const PlaylistItem = z.object({
    name: z.string(),
    id: z.string(),
});
export type PlaylistItem = z.infer<typeof PlaylistItem>;

export const User = z.object({
    id: z.string(),
    username: z.string().min(3).max(256),
    email: z.string().email(),
    gamesWon: z.number().int(),
    gamesPlayed: z.number().int(),
    totalScore: z.number().int(),

    avatarStyle: z.string().min(1).max(64),
    avatarSeed: z.string().min(1).max(128),

    createdAt: z.date().nullable(),
    updatedAt: z.date().nullable(),
});
export type User = z.infer<typeof User>;

export const RoomSpec = z.object({
    hostUserId: z.string(),
    name: z.string(),
    pin: z.number().nullable(),
    numberOfRounds: z.number(),
    playlistId: z.string(),
    roundDurationSeconds: z.number(),
});
export type RoomSpec = z.infer<typeof RoomSpec>;

export const Room = RoomSpec.extend({
    id: z.string(),
    roomStatus: z.string(),
    playlist: z.object({ name: z.string() }),
});
export type Room = z.infer<typeof Room>;

export const Achievement = z.object({
    id: z.string(),
    code: z.string().min(1).max(64),
    name: z.string().min(1).max(128),
    description: z.string().max(512).nullable(),
    icon: z.string().max(256).nullable(),
    points: z.number().int(),
    metric: z.string(),
    threshold: z.number().int().nonnegative(),
    createdAt: z.date().nullable(),
    updatedAt: z.date().nullable(),
});
export type Achievement = z.infer<typeof Achievement>;

// User achievement data types
export const UserAchievement = z.object({
    userId: z.string(),
    achievementId: z.string(),
    unlockedAt: z.string(),
});
export type UserAchievement = z.infer<typeof UserAchievement>;

export const UserStats = z.object({
    id: z.string(),
    username: z.string(),
    gamesWon: z.number().int(),
    gamesPlayed: z.number().int(),
    totalScore: z.number().int(),
});
export type UserStats = z.infer<typeof UserStats>;

export const UserAchievementItem = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    icon: z.string().nullable(),
    points: z.number().int(),
    unlockedAt: z.string(),
});
export type UserAchievementItem = z.infer<typeof UserAchievementItem>;

// Leaderboard types
export const LeaderboardQuery = z.object({
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).default(0),
});
export type LeaderboardQuery = z.infer<typeof LeaderboardQuery>;

export const LeaderboardEntry = z.object({
    position: z.number().int().positive(),
    id: z.string(),
    username: z.string(),
    gamesWon: z.number().int(),
    gamesPlayed: z.number().int(),
    totalScore: z.number().int(),
    avatarStyle: z.string(),
    avatarSeed: z.string(),
});
export type LeaderboardEntry = z.infer<typeof LeaderboardEntry>;
