// dto/src/youtube.ts
import { z } from "zod";

/**
 * Zod schema for a YouTube playlist.
 * Used when listing the user's playlists from the YouTube API.
 */
export const YoutubePlaylistSchema = z.object({
    /** YouTube playlist ID (e.g. "PLxxxxxxxx") */
    id: z.string(),
    /** Human-readable playlist title */
    title: z.string(),
    /** Thumbnail URL (medium/default) or null if none */
    thumbnailUrl: z.string().url().nullable(),
    /** Number of items in the playlist */
    itemCount: z.number().int().nonnegative(),
});

/**
 * Zod schema for a single track (video) from a YouTube playlist.
 * We only store metadata + link, not the audio file.
 */
export const YoutubeAudioTrackSchema = z.object({
    /** Internal ID in our app (can be the same as videoId) */
    id: z.string(),
    /** YouTube video ID (e.g. "dQw4w9WgXcQ") */
    videoId: z.string(),
    /** Video / track title */
    title: z.string(),
    /** Channel / artist name */
    channelTitle: z.string(),
    /** URL to play on YouTube (e.g. https://www.youtube.com/watch?v=videoId) */
    audioUrl: z.string().url(),
});

/**
 * Optional: schema for a "start game from playlist" response.
 * Even if you don't implement gameplay yourself, this DTO can be used
 * by your teammate on the game side.
 */
export const StartYoutubeGameResponseSchema = z.object({
    /** Game identifier in our system */
    gameId: z.string(),
    /** The playlist ID this game is based on */
    playlistId: z.string(),
    /** Total number of tracks in this game */
    totalTracks: z.number().int().nonnegative(),
    /** All tracks that belong to this game */
    tracks: z.array(YoutubeAudioTrackSchema),
});

// ---------- Type aliases inferred from schemas ----------

export type YoutubePlaylistDto = z.infer<typeof YoutubePlaylistSchema>;
export type YoutubeAudioTrackDto = z.infer<typeof YoutubeAudioTrackSchema>;
export type StartYoutubeGameResponseDto = z.infer<
    typeof StartYoutubeGameResponseSchema
>;
