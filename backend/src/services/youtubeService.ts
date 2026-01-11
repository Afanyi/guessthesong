import "dotenv/config";

import type { OAuth2Client } from "google-auth-library";
import { google } from "googleapis";

import {
    YoutubeAudioTrackSchema,
    YoutubePlaylistSchema,
    type YoutubeAudioTrackDto,
    type YoutubePlaylistDto,
} from "@guessthesong/dto";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = `${
    process.env.BACKEND_BASE_URL ? process.env.BACKEND_BASE_URL : "http://localhost:3000"
}/api/music/youtube/callback`;

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
    // eslint-disable-next-line no-console
    console.warn(
        "[youtubeService] Missing Google OAuth env vars. " +
            "GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REDIRECT_URI must be set."
    );
}

export function createOAuthClient(): OAuth2Client {
    return new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI);
}

/** Fetch playlists of the authenticated user. */
export async function fetchUserPlaylists(
    oauth2Client: OAuth2Client
): Promise<YoutubePlaylistDto[]> {
    const youtube = google.youtube({
        version: "v3",
        auth: oauth2Client,
    });

    const results: YoutubePlaylistDto[] = [];
    let nextPageToken: string | undefined;

    do {
        const res = await youtube.playlists.list({
            part: ["id", "snippet", "contentDetails"],
            mine: true,
            maxResults: 50,
            pageToken: nextPageToken,
        });

        const items = res.data.items ?? [];

        for (const item of items) {
            const playlistId = item.id;
            const snippet = item.snippet;
            const contentDetails = item.contentDetails;

            if (!playlistId || !snippet) continue;

            const thumb =
                snippet.thumbnails?.medium?.url ?? snippet.thumbnails?.default?.url ?? null;

            const dto = YoutubePlaylistSchema.parse({
                id: playlistId,
                title: snippet.title ?? "(no title)",
                thumbnailUrl: thumb,
                itemCount: contentDetails?.itemCount ?? 0,
            });

            results.push(dto);
        }

        nextPageToken = res.data.nextPageToken ?? undefined;
    } while (nextPageToken);

    return results;
}

/** Fetch tracks (videos) from a specific playlist. */
export async function fetchPlaylistAudioTracks(
    oauth2Client: OAuth2Client,
    playlistId: string
): Promise<YoutubeAudioTrackDto[]> {
    const youtube = google.youtube({
        version: "v3",
        auth: oauth2Client,
    });

    const results: YoutubeAudioTrackDto[] = [];
    let nextPageToken: string | undefined;

    do {
        const res = await youtube.playlistItems.list({
            part: ["snippet", "contentDetails"],
            playlistId,
            maxResults: 50,
            pageToken: nextPageToken,
        });

        const items = res.data.items ?? [];

        for (const item of items) {
            const snippet = item.snippet;
            const contentDetails = item.contentDetails;
            const videoId = contentDetails?.videoId;

            if (!snippet || !videoId) continue;

            const dto = YoutubeAudioTrackSchema.parse({
                id: videoId,
                videoId,
                title: snippet.title ?? "(no title)",
                channelTitle: snippet.channelTitle ?? "",
                audioUrl: `https://www.youtube.com/watch?v=${videoId}`,
            });

            results.push(dto);
        }

        nextPageToken = res.data.nextPageToken ?? undefined;
    } while (nextPageToken);

    return results;
}
