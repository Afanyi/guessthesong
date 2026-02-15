import { z } from "zod";
import {
    Room,
    PlaylistItem as PlaylistItem,
    UserStats,
    UserAchievement,
    LeaderboardEntry,
    User,
} from "./shared-types.js";

// User request/response types
export const CreateUserRequest = z.object({
    username: z
        .string()
        .min(3, "Username must be at least 3 characters")
        .max(256, "Username must be at most 256 characters"),
    email: z.email("Email must be a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    avatarStyle: z.string().min(1).max(64).optional(),
    avatarSeed: z.string().min(1).max(128).optional(),
});
export type CreateUserRequest = z.infer<typeof CreateUserRequest>;

export const LoginRequest = z.object({
    email: z.email("Email must be a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});
export type LoginRequest = z.infer<typeof LoginRequest>;

export const UpdateUserRequest = z.object({
    username: z
        .string()
        .min(3, "Username must be at least 3 characters")
        .max(256, "Username must be at most 256 characters")
        .optional(),
    email: z.email("Email must be a valid email address").optional(),
    password: z.string().min(8, "New password must be at least 8 characters").optional(),
    avatarStyle: z.string().min(1).max(64).optional(),
    avatarSeed: z.string().min(1).max(128).optional(),
});
export type UpdateUserRequest = z.infer<typeof UpdateUserRequest>;

export const GetRoomsResponse = z.array(Room);
export type GetRoomsResponse = z.infer<typeof GetRoomsResponse>;

// GET /users/rooms
export const GetUserRoomsResponse = z.array(Room);
export type GetUserRoomsResponse = z.infer<typeof GetUserRoomsResponse>;

// POST /users
export const CreateUserResponse = z.object({
    user: User,
});
export type CreateUserResponse = z.infer<typeof CreateUserResponse>;

// PUT /users
export const UpdateUserResponse = z.object({
    user: User,
    accessToken: z.string(),
});
export type UpdateUserResponse = z.infer<typeof UpdateUserResponse>;

// POST /room
export const CreateRoomRequest = z.object({
    name: z.string(),
    hostUserId: z.string(),
    playlistId: z.string(),
    numberOfRounds: z.number(),
    roundDurationSeconds: z.number(),
    pin: z.number().optional(),
});
export type CreateRoomRequest = z.infer<typeof CreateRoomRequest>;
export const CreateRoomResponse = Room;
export type CreateRoomResponse = z.infer<typeof CreateRoomResponse>;

// POST /room/:id/player
export const JoinRoomRequest = z.object({
    userId: z.uuid(),
    playerName: z.string(),
    password: z.string().optional(),
});
export type JoinRoomRequest = z.infer<typeof JoinRoomRequest>;
export const JoinRoomResponse = z.object({ wsToken: z.string() });
export type JoinRoomResponse = z.infer<typeof JoinRoomResponse>;

export const DownloadYoutubePlaylistRequest = z.object({ url: z.string() });
export type DownloadYoutubePlaylistRequest = z.infer<typeof DownloadYoutubePlaylistRequest>;
export const DownloadYoutubePlaylistResponse = z.object({
    metadata: z.object({
        name: z.string(),
        songs: z.array(
            z.object({
                id: z.string(),
                name: z.string(),
                lengthSeconds: z.number(),
                channel: z.string(),
            })
        ),
    }),
    wsUrl: z.string(),
});
export type DownloadYoutubePlaylistResponse = z.infer<typeof DownloadYoutubePlaylistResponse>;

// POST /normalize-song-title
export const NormalizeSongTitleRequest = z.object({
    titles: z.array(z.string()),
});
export type NormalizeSongTitleRequest = z.infer<typeof NormalizeSongTitleRequest>;

export const NormalizeSongTitleResponse = z.object({
    normalizedTitles: z.array(z.string()),
});
export type NormalizeSongTitleResponse = z.infer<typeof NormalizeSongTitleResponse>;

// GET /playlists
export const ListPlaylistsResponse = z.object({
    playlists: z.array(PlaylistItem),
});
export type ListPlaylistsResponse = z.infer<typeof ListPlaylistsResponse>;

// User achievement request/response types
export const UserProfileResponse = z.object({
    user: UserStats,
    achievementPoints: z.number().int(),
    achievements: z.array(UserAchievement),
});
export type UserProfileResponse = z.infer<typeof UserProfileResponse>;

export const LeaderboardResponse = z.array(LeaderboardEntry);
export type LeaderboardResponse = z.infer<typeof LeaderboardResponse>;
// GET /achievements
export const GetAchievementsResponse = z.array(
    z.object({
        id: z.string(),
        code: z.string(),
        name: z.string(),
        description: z.string().nullable(),
        icon: z.string().nullable(),
        points: z.number(),
        metric: z.string(),
        threshold: z.number(),
        createdAt: z.date().nullable(),
        updatedAt: z.date().nullable(),
    })
);
export type GetAchievementsResponse = z.infer<typeof GetAchievementsResponse>;

// GET /users/:userId/achievements
export const GetUserAchievementsResponse = z.array(UserAchievement);
export type GetUserAchievementsResponse = z.infer<typeof GetUserAchievementsResponse>;
