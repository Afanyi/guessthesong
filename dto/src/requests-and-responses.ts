import { z } from "zod";
import { Room, RoomSpec } from "./shared-types.js";

// GET /rooms
export const ListedRoom = z.object({
    name: z.string(),
    id: z.string(),
    numberOfRounds: z.number(),
    roundTime: z.number(),
    playlistName: z.string(),
    ownerPlayerName: z.string(),
    roomStatus: z.string(),
});
export type ListedRoom = z.infer<typeof ListedRoom>;
export const ListRoomsResponse = z.array(ListedRoom);
export type ListRoomsResponse = z.infer<typeof ListRoomsResponse>;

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
export const CreateRoomResponse = z.object({ id: z.string() });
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
    title: z.string(),
    songs: z.array(
        z.object({
            id: z.string(),
            title: z.string(),
            channel: z.string(),
            lengthSeconds: z.number(),
        })
    ),
    progressUpdateUrl: z.string(),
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
