import { z } from "zod";
import { Room, RoomSpec } from "./shared-types.js";

// GET /room
export const ListRoomsResponse = z.array(Room);
export type ListRoomsResponse = z.infer<typeof ListRoomsResponse>;

// POST /room
export const CreateRoomRequest = RoomSpec;
export type CreateRoomRequest = z.infer<typeof CreateRoomRequest>;
export const CreateRoomResponse = Room;
export type CreateRoomResponse = z.infer<typeof CreateRoomResponse>;

// PUT /room/:id
export const EditRoomRequest = RoomSpec;
export type EditRoomRequest = z.infer<typeof EditRoomRequest>;

// POST /room/:id/player
export const JoinRoomRequest = z.object({
    userId: z.string().uuid(),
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
    title: z.string().min(1, "Title is required"),
});
export type NormalizeSongTitleRequest = z.infer<typeof NormalizeSongTitleRequest>;

export const NormalizeSongTitleResponse = z.object({
    normalizedTitle: z.string(),
});
export type NormalizeSongTitleResponse = z.infer<typeof NormalizeSongTitleResponse>;
