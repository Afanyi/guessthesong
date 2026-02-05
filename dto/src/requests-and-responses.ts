import { z } from "zod";
import {
    Room,
    RoomSpec,
    UserData,
    RoomData,
    PlaylistItem,
    DbAchievement,
    DbGuess,
    DbParticipant,
    DbRound,
    DbSong,
    DbUserAchievement,
    UserStats,
    UserAchievementItem,
} from "./shared-types.js";

// User request/response types
export const CreateUserRequest = z.object({
    username: z.string().min(3).max(256),
    email: z.string().email(),
    password: z.string().min(8),
    avatarStyle: z.string().min(1).max(64).optional(),
    avatarSeed: z.string().min(1).max(128).optional(),
});
export type CreateUserRequest = z.infer<typeof CreateUserRequest>;

export const LoginRequest = z.object({
    email: z.string().email(),
    password: z.string().min(8),
});
export type LoginRequest = z.infer<typeof LoginRequest>;

export const UpdateUserRequest = z.object({
    username: z.string().min(3).max(256).optional(),
    email: z.string().email().optional(),
    avatarStyle: z.string().min(1).max(64).optional(),
    avatarSeed: z.string().min(1).max(128).optional(),
});
export type UpdateUserRequest = z.infer<typeof UpdateUserRequest>;

// GET /rooms (new service-based response)
export const GetRoomsResponse = z.object({
    rooms: z.array(RoomData),
});
export type GetRoomsResponse = z.infer<typeof GetRoomsResponse>;

// GET /rooms (legacy response)
export const ListRoomsResponse = z.array(Room);
export type ListRoomsResponse = z.infer<typeof ListRoomsResponse>;

// GET /rooms/:id
export const GetRoomResponse = z.object({
    room: RoomData,
});
export type GetRoomResponse = z.infer<typeof GetRoomResponse>;

// PUT /rooms/:id
export const UpdateRoomResponse = z.object({
    room: RoomData,
});
export type UpdateRoomResponse = z.infer<typeof UpdateRoomResponse>;

// GET /users/rooms
export const GetUserRoomsResponse = z.object({
    rooms: z.array(RoomData),
});
export type GetUserRoomsResponse = z.infer<typeof GetUserRoomsResponse>;

// GET /users
export const GetUsersResponse = z.object({
    users: z.array(UserData),
});
export type GetUsersResponse = z.infer<typeof GetUsersResponse>;

// GET /users/:id
export const GetUserResponse = z.object({
    user: UserData,
});
export type GetUserResponse = z.infer<typeof GetUserResponse>;

// GET /users/username/:username/id
export const GetUserIdResponse = z.object({
    userId: z.string().uuid(),
});
export type GetUserIdResponse = z.infer<typeof GetUserIdResponse>;

// POST /users
export const CreateUserResponse = z.object({
    user: UserData,
});
export type CreateUserResponse = z.infer<typeof CreateUserResponse>;

// PUT /users
export const UpdateUserResponse = z.object({
    user: UserData,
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

// PUT /room/:id
export const EditRoomRequest = RoomSpec;
export type EditRoomRequest = z.infer<typeof EditRoomRequest>;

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

// Achievement request/response types
export const CreateAchievementRequest = z.object({
    code: z.string().min(1).max(64),
    name: z.string().min(1).max(128),
    description: z.string().max(512).optional(),
    icon: z.string().max(256).optional(),
    points: z.number().int().optional(),
    metric: z.enum(["wins", "played", "score"]),
    threshold: z.number().int().nonnegative(),
});
export type CreateAchievementRequest = z.infer<typeof CreateAchievementRequest>;

export const UpdateAchievementRequest = z.object({
    name: z.string().min(1).max(128).optional(),
    description: z.string().max(512).optional(),
    icon: z.string().max(256).optional(),
    points: z.number().int().optional(),
    metric: z.enum(["wins", "played", "score"]),
    threshold: z.number().int().nonnegative(),
});
export type UpdateAchievementRequest = z.infer<typeof UpdateAchievementRequest>;

// Guess request/response types
export const CreateGuessRequest = z.object({
    roundId: z.string(),
    userId: z.string(),
    guessText: z.string().min(1).max(512),
    normalizedGuessText: z.string().max(512).optional(),
    isCorrect: z.boolean().optional(),
    timeMs: z.number().int().min(0).optional(),
    points: z.number().int().optional(),
});
export type CreateGuessRequest = z.infer<typeof CreateGuessRequest>;

export const UpdateGuessRequest = z.object({
    guessText: z.string().min(1).max(512).optional(),
    normalizedGuessText: z.string().max(512).nullable().optional(),
    isCorrect: z.boolean().optional(),
    timeMs: z.number().int().min(0).nullable().optional(),
    points: z.number().int().optional(),
});
export type UpdateGuessRequest = z.infer<typeof UpdateGuessRequest>;

// Participant (room_players) request/response types
export const CreateParticipantRequest = z.object({
    roomId: z.string(),
    userId: z.string(),
    score: z.number().int().min(0).default(0),
});
export type CreateParticipantRequest = z.infer<typeof CreateParticipantRequest>;

export const UpdateParticipantRequest = z.object({
    score: z.number().int().min(0).optional(),
});
export type UpdateParticipantRequest = z.infer<typeof UpdateParticipantRequest>;

// Round request/response types
export const CreateRoundRequest = z.object({
    roomId: z.string(),
    songId: z.string(),
    roundNumber: z.number().int(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
});
export type CreateRoundRequest = z.infer<typeof CreateRoundRequest>;

// Song request/response types
export const CreateSongRequest = z.object({
    externalId: z.string(),
    source: z.string(),
    title: z.string(),
    artist: z.string(),
    album: z.string(),
    category: z.enum(["Pop", "Hip-Hop", "Rock", "R&B", "Country", "German"]),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
});
export type CreateSongRequest = z.infer<typeof CreateSongRequest>;

export const AssignSongRequest = z.object({
    id: z.string(),
    externalId: z.string(),
    category: z.enum(["Pop", "Hip-Hop", "Rock", "R&B", "Country", "German"]),
});
export type AssignSongRequest = z.infer<typeof AssignSongRequest>;

// User achievement request/response types
export const CreateUserAchievementRequest = z.object({
    userId: z.string(),
    achievementId: z.string(),
    unlockedAt: z.string().optional(),
});
export type CreateUserAchievementRequest = z.infer<typeof CreateUserAchievementRequest>;

export const UserProfileResponse = z.object({
    user: UserStats,
    achievementPoints: z.number().int(),
    achievements: z.array(UserAchievementItem),
});
export type UserProfileResponse = z.infer<typeof UserProfileResponse>;
// Leaderboard request/response types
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

export const LeaderboardResponse = z.array(LeaderboardEntry);
export type LeaderboardResponse = z.infer<typeof LeaderboardResponse>;
// Achievement types (for use in frontend/components)
export const Achievement = DbAchievement;
export type Achievement = z.infer<typeof Achievement>;

export const UserAchievement = DbUserAchievement;
export type UserAchievement = z.infer<typeof UserAchievement>;
