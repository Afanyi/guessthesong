import { z } from "zod";

// Validation schemas
export const idSchema = z.string().uuid({
    message: "Invalid id format. Please provide a valid UUID.",
});

export const roomIdSchema = z.string().uuid({
    message: "Invalid room id format. Please provide a valid UUID.",
});

export const userIdSchema = z.string().uuid({
    message: "Invalid user id format. Please provide a valid UUID.",
});

export const usernameSchema = z.string().min(1, {
    message: "Invalid username format. Please provide a valid username.",
});

// User data type
export const UserData = z.object({
    id: z.string().uuid(),
    username: z.string(),
    email: z.string(),
    avatarStyle: z.string(),
    avatarSeed: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
});
export type UserData = z.infer<typeof UserData>;

// Room data type
export const RoomData = z.object({
    id: z.string().uuid(),
    hostUserId: z.string().uuid(),
    name: z.string(),
    pin: z.number().optional(),
    roomStatus: z.string(),
    numberOfRounds: z.number(),
    playlistId: z.string().uuid(),
    roundDurationSeconds: z.number(),
    createdAt: z.date(),
    updatedAt: z.date(),
});
export type RoomData = z.infer<typeof RoomData>;

// Playlist item
export const PlaylistItem = z.object({
    name: z.string(),
    id: z.string(),
});
export type PlaylistItem = z.infer<typeof PlaylistItem>;

// Download progress (websocket message)
export const DownloadProgress = z.object({
    songs: z.array(
        z.object({
            id: z.string(),
            state: z.enum(["pending", "completed", "failed"]),
        })
    ),
    readyToSave: z.boolean(),
});
export type DownloadProgress = z.infer<typeof DownloadProgress>;

export const DbUser = z.object({
    id: z.string(),
    username: z.string().min(3).max(256),
    email: z.string().email(),
    gamesWon: z.number().int(),
    gamesPlayed: z.number().int(),
    totalScore: z.number().int(),

    avatarStyle: z.string().min(1).max(64),
    avatarSeed: z.string().min(1).max(128),

    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
});
export type DbUser = z.infer<typeof DbUser>;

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
    playlistName: z.string(),
});
export type Room = z.infer<typeof Room>;
// Achievement data types
export const AchievementMetric = z.enum(["wins", "played", "score"]);
export type AchievementMetric = z.infer<typeof AchievementMetric>;

export const DbAchievement = z.object({
    id: z.string(),
    code: z.string().min(1).max(64),
    name: z.string().min(1).max(128),
    description: z.string().max(512).optional(),
    icon: z.string().max(256).optional(),
    points: z.number().int(),
    metric: AchievementMetric,
    threshold: z.number().int().nonnegative(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
});
export type DbAchievement = z.infer<typeof DbAchievement>;

// Guess data types
export const DbGuess = z.object({
    id: z.string(),
    roundId: z.string(),
    userId: z.string(),
    guessText: z.string().min(1).max(512),
    normalizedGuessText: z.string().max(512).nullable().optional(),
    isCorrect: z.boolean().default(false),
    guessedAt: z.coerce.date(),
    timeMs: z.number().int().min(0).nullable().optional(),
    points: z.number().int().default(0),
});
export type DbGuess = z.infer<typeof DbGuess>;

// Room participant (room_players) data types
export const DbParticipant = z.object({
    roomId: z.string(),
    userId: z.string(),
    score: z.number().int().min(0).default(0),
});
export type DbParticipant = z.infer<typeof DbParticipant>;

// Round data types
export const DbRound = z.object({
    id: z.string(),
    roomId: z.string(),
    songId: z.string(),
    roundNumber: z.number().int(),
});
export type DbRound = z.infer<typeof DbRound>;

// Song data types
export const SongCategory = z.enum(["Pop", "Hip-Hop", "Rock", "R&B", "Country", "German"]);
export type SongCategory = z.infer<typeof SongCategory>;

export const DbSong = z.object({
    id: z.string(),
    externalId: z.string(),
    source: z.string(),
    title: z.string(),
    artist: z.string(),
    album: z.string(),
    category: SongCategory,
});
export type DbSong = z.infer<typeof DbSong>;

// User achievement data types
export const DbUserAchievement = z.object({
    userId: z.string(),
    achievementId: z.string(),
    unlockedAt: z.string(),
});
export type DbUserAchievement = z.infer<typeof DbUserAchievement>;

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
    description: z.string().nullable().optional(),
    icon: z.string().nullable().optional(),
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

// Achievement types (for use in frontend/components)
export const Achievement = DbAchievement;
export type Achievement = z.infer<typeof Achievement>;

export const UserAchievement = DbUserAchievement;
export type UserAchievement = z.infer<typeof UserAchievement>;
