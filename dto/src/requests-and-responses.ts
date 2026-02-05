import { z } from "zod";
import { Room, RoomSpec } from "./shared-types.js";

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

// User request/response types
export const CreateUserRequest = z.object({
    username: z.string().min(3).max(256),
    email: z.string().email(),
    password: z.string().min(8),
    avatarStyle: z.string().min(1).max(64).optional(),
    avatarSeed: z.string().min(1).max(128).optional(),
});
export type CreateUserRequest = z.infer<typeof CreateUserRequest>;

export const UpdateUserRequest = z.object({
    username: z.string().min(3).max(256).optional(),
    email: z.string().email().optional(),
    avatarStyle: z.string().min(1).max(64).optional(),
    avatarSeed: z.string().min(1).max(128).optional(),
});
export type UpdateUserRequest = z.infer<typeof UpdateUserRequest>;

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

// GET /rooms
export const ListRoomsResponse = z.array(Room);
export type ListRoomsResponse = z.infer<typeof ListRoomsResponse>;

// GET /rooms
export const GetRoomsResponse = z.object({
    rooms: z.array(RoomData),
});
export type GetRoomsResponse = z.infer<typeof GetRoomsResponse>;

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
export const PlaylistItem = z.object({
    name: z.string(),
    id: z.string(),
});
export type PlaylistItem = z.infer<typeof PlaylistItem>;

export const ListPlaylistsResponse = z.object({
    playlists: z.array(PlaylistItem),
});
export type ListPlaylistsResponse = z.infer<typeof ListPlaylistsResponse>;
