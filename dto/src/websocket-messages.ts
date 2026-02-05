import { z } from "zod";
import { Playlist, RoomSpec } from "./shared-types";
import { DownloadProgress } from "./requests-and-responses";

// ServerRoomState is server-internal and defined there
export const ClientRoomState = z
    .object({
        chat: z.array(
            z.object({
                author: z.string(),
                text: z.string(),
            })
        ),
        options: RoomSpec,
    })
    .and(
        z.discriminatedUnion("state", [
            z.object({
                state: z.literal("lobby"),
                players: z.array(z.object({ name: z.string() })),
            }),
            z.object({
                state: z.literal("gameplay"),
                leaderboardOpen: z.boolean(),
                titleHint: z.string(),
                round: z.number(),
                players: z.array(
                    z.object({
                        name: z.string(),
                        avatarStyle: z.string(),
                        avatarSeed: z.string(),
                        points: z.number(),
                        done: z.boolean(),
                        typing: z.boolean(),
                        reaction: z.string().optional(),
                    })
                ),
            }),
        ])
    );
export type ClientRoomState = z.infer<typeof ClientRoomState>;

export const ServerToClientMessage = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("roomState"),
        roomState: ClientRoomState,
    }),
    z.object({
        type: z.literal("startTimerAndMusic"),
        musicUrl: z.string(),
    }),
    z.object({
        type: z.literal("stopTimerAndMusic"),
    }),
]);
export type ServerToClientMessage = z.infer<typeof ServerToClientMessage>;

export const ClientToServerMessage = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("start"),
    }),
    z.object({
        type: z.literal("chat"),
        text: z.string(),
    }),
    z.object({
        type: z.literal("skip"),
    }),
    z.object({
        type: z.literal("stop"),
    }),
    z.object({
        type: z.literal("reaction"),
        emoji: z.string(),
    }),
]);
export type ClientToServerMessage = z.infer<typeof ClientToServerMessage>;

export const DownloadYoutubePlaylistServerToClientMessage = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("videoDownloaded"),
        id: z.string(),
    }),
    z.object({
        type: z.literal("submitReady"),
    }),
    z.object({
        type: z.literal("submitSuccessful"),
    }),
]);
export type DownloadYoutubePlaylistServerToClientMessage = z.infer<
    typeof DownloadYoutubePlaylistServerToClientMessage
>;

export const DownloadYoutubePlaylistClientToServerMessage = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("submit"),
        songs: z.array(
            z.object({
                id: z.string(),
                newTitle: z.string(),
            })
        ),
    }),
    // TS exhaustiveness check only works with ≥ 2 cases
    z.object({ type: z.literal("dummy") }),
]);
export type DownloadYoutubePlaylistClientToServerMessage = z.infer<
    typeof DownloadYoutubePlaylistClientToServerMessage
>;
