import fs from "fs";
import path from "path";
import { createInterface } from "readline";
import { fileURLToPath } from "url";
import { spawn } from "child_process";
import { z } from "zod";

import { Database } from "src/database";
import { DownloadYoutubePlaylistRequest, DownloadYoutubePlaylistResponse } from "@guessthesong/dto";
import { songs as songsDb } from "src/database/schema";

// Example payload: `{"_type": "url", "ie_key": "Youtube", "id": "QdQr2u-Kb9g", "url": "https://www.youtube.com/watch?v=QdQr2u-Kb9g", "title": "Frontliner & Geck-o - Up There", "description": null, "duration": 262, "channel_id": "UCR4AAANS4F_77AcFkpMDFkA", "channel": "Geck-o", "channel_url": "https://www.youtube.com/channel/UCR4AAANS4F_77AcFkpMDFkA", "uploader": "Geck-o", "uploader_id": "@Geck-o-", "uploader_url": "https://www.youtube.com/@Geck-o-", "thumbnails": [{"url": "https://i.ytimg.com/vi/QdQr2u-Kb9g/hqdefault.jpg?sqp=-oaymwE1CKgBEF5IVfKriqkDKAgBFQAAiEIYAXABwAEG8AEB-AH-CYAC0AWKAgwIABABGGUgYihRMA8=&rs=AOn4CLCwAV6lJPDzcAhHOKtw5RZy_kYb_A", "height": 94, "width": 168}, {"url": "https://i.ytimg.com/vi/QdQr2u-Kb9g/hqdefault.jpg?sqp=-oaymwE1CMQBEG5IVfKriqkDKAgBFQAAiEIYAXABwAEG8AEB-AH-CYAC0AWKAgwIABABGGUgYihRMA8=&rs=AOn4CLACcmlt0YjKaEtNifLQjV8hVspLRg", "height": 110, "width": 196}, {"url": "https://i.ytimg.com/vi/QdQr2u-Kb9g/hqdefault.jpg?sqp=-oaymwE2CPYBEIoBSFXyq4qpAygIARUAAIhCGAFwAcABBvABAfgB_gmAAtAFigIMCAAQARhlIGIoUTAP&rs=AOn4CLDacgIv33DnEg2nseSlRKKpnx3Lqw", "height": 138, "width": 246}, {"url": "https://i.ytimg.com/vi/QdQr2u-Kb9g/hqdefault.jpg?sqp=-oaymwE2CNACELwBSFXyq4qpAygIARUAAIhCGAFwAcABBvABAfgB_gmAAtAFigIMCAAQARhlIGIoUTAP&rs=AOn4CLC8cv_LydlcCPjwsFwaozf_v4Ssiw", "height": 188, "width": 336}], "timestamp": null, "release_timestamp": null, "availability": null, "view_count": 15000, "live_status": null, "channel_is_verified": null, "__x_forwarded_for_ip": null, "webpage_url": "https://www.youtube.com/watch?v=QdQr2u-Kb9g", "original_url": "https://www.youtube.com/watch?v=QdQr2u-Kb9g", "webpage_url_basename": "watch", "webpage_url_domain": "youtube.com", "extractor": "youtube", "extractor_key": "Youtube", "playlist_count": 2, "playlist": "fwe \"\" test", "playlist_id": "PL9f79vaU9-Iwhei2UTh3JQiWJbbEGBF88", "playlist_title": "fwe \"\" test", "playlist_uploader": "kangalio 2", "playlist_uploader_id": "@kangalio2", "playlist_channel": "kangalio 2", "playlist_channel_id": "UCR8LkIhjLe-EonfXL7m6jCA", "playlist_webpage_url": "https://www.youtube.com/playlist?list=PL9f79vaU9-Iwhei2UTh3JQiWJbbEGBF88", "n_entries": 2, "playlist_index": 2, "__last_playlist_index": 2, "playlist_autonumber": 2, "epoch": 1769771663, "duration_string": "4:22", "release_year": null, "_version": {"version": "2025.12.08", "current_git_head": null, "release_git_head": "7a52ff29d86efc8f3adeba977b2009ce40b8e52e", "repository": "yt-dlp/yt-dlp"}}`
const YtDlpVideo = z.object({
    id: z.string(),
    playlist_title: z.string(),
    title: z.string(),
    channel: z.string(),
    duration: z.number(),
});
type YtDlpVideo = z.infer<typeof YtDlpVideo>;

// Path to the songs folder relative to backend/public/songs
const SONGS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/songs");

/**
 * Spawns a child process to run the given binary with arguments,
 * and parses its stdout line by line, invoking the callback for each line.
 * @param binary The binary to run (e.g., "yt-dlp").
 * @param args The arguments to pass to the binary.
 * @param callback The callback to invoke for each line of stdout.
 */
async function spawnAndParseLines(
    binary: string,
    args: string[],
    callback: (line: string) => void
): Promise<void> {
    const process = spawn(binary, args, {
        stdio: ["ignore", "pipe", "pipe"],
    });

    process.stderr.on("data", (data) => {
        console.error("[yt-dlp]", data.toString());
    });

    const readline = createInterface({
        input: process.stdout,
    });

    return new Promise((resolve, reject) => {
        readline.on("line", callback);

        process.on("error", reject);

        process.on("close", (code) => {
            readline.close();
            if (code !== 0) {
                console.warn(`[yt-dlp] exited with code ${code} (some videos may have failed)`);
            }
            resolve();
        });
    });
}

function ytdlpArgs({ url, onlyMetadata }: { url: string; onlyMetadata: boolean }): string[] {
    return [
        ["--print-json"], // Output video info as JSON lines
        ["-i"], // Ignore errors
        ["--extractor-args", "youtube:player_client=default,-android_sdkless"], // Extractor arguments, use default player client to avoid age restrictions
        ["-R", "10"], // Retry on errors up to 10 times
        ["--retry-sleep", "exp=1:10"], // Sleep between retries with exponential backoff from 1s to 10s
        ["--sleep-requests", "0.25"], // Sleep 0.25s between requests
        ["-f", "bestaudio/best"], // Select best audio format
        ["-x"], // Extract audio
        ["--audio-format", "mp3"], // Convert to mp3
        ["-o", path.join(SONGS_DIR, "%(id)s.%(ext)s")], // Save as SONGS_DIR/<video id>.mp3
        onlyMetadata ? ["--flat-playlist"] : [],
        [url],
    ].flat();
}

async function fetchPlaylistMetadata(url: string): Promise<YtDlpVideo[]> {
    const videos: YtDlpVideo[] = [];

    await spawnAndParseLines("yt-dlp", ytdlpArgs({ url, onlyMetadata: true }), (line) => {
        try {
            videos.push(YtDlpVideo.parse(JSON.parse(line)));
        } catch (error) {
            console.error("Failed to parse line:", line, error);
        }
    });

    return videos;
}

async function downloadPlaylist({
    url,
    songs,
    setProgress,
}: {
    url: string;
    songs: YtDlpVideo[];
    setProgress: (_: DownloadProgress) => void;
}) {
    const progress: DownloadProgress = {
        songs: songs.map((song) => ({ id: song.id, state: "pending" as const })),
        readyToSave: false,
    };

    await spawnAndParseLines("yt-dlp", ytdlpArgs({ url, onlyMetadata: false }), (line) => {
        // TODO: find a way to get the video ID that's about to be downloaded
        // In order to set failed state and currently-downloading state
        try {
            const video = YtDlpVideo.parse(JSON.parse(line));
            progress.songs.find((s) => s.id === video.id)!.state = "completed";
            setProgress(progress);
        } catch (error) {
            console.error("Failed to parse line:", line, error);
        }
    });
    progress.readyToSave = true;
    setProgress(progress);
}

/**
 * Downloads a YouTube playlist from the given URL using yt-dlp,
 * converts videos to mp3, saves them to the songs directory,
 * and inserts metadata into the database.
 * @param param0 The request object containing the playlist URL.
 * @param db The database instance to insert song metadata.
 * @returns A response indicating success or failure.
 */
async function downloadPlaylistFromUrl(
    url: string,
    songs: YtDlpVideo[],
    db: Database,
    setProgress: (_: DownloadProgress) => void
): Promise<undefined | { statusCode: number; message: string }> {
    console.log(`Starting to download playlist from URL: ${url}`);

    await downloadPlaylist({ url, setProgress, songs });

    const downloadedVideos = songs.filter((song) =>
        fs.existsSync(path.join(SONGS_DIR, `${song.id}.mp3`))
    );

    if (downloadedVideos.length === 0) {
        return { statusCode: 500, message: "No mp3 files found after download" };
    }

    const playlistName = songs[0].playlist_title ?? "Unknown Playlist";

    console.log(
        `Downloaded playlist ${playlistName}: ${downloadedVideos.map((v) => v.title).join(", ")}`
    );

    try {
        // FIXME: categorize properly and fill existing metadata
        await db
            .insert(songsDb)
            .values(
                downloadedVideos.map((video) => ({
                    externalId: `${video.id}.mp3`,
                    source: "local",
                    artist: "Unknown Artist",
                    album: "Unknown Album",
                    category: "Pop" as const,
                    title: video.title,
                    playlistName,
                }))
            )
            // TODO: this is a temporary measure; we should add a join table for playlist_songs so that we can have the same song in multiple playlists but only once in the songs table and downloaded once
            .onConflictDoNothing({
                target: [songsDb.externalId, songsDb.source],
            });
    } catch (error) {
        console.error("Database insert error:", error);
        throw error;
    }
}

type DownloadProgress = {
    songs: {
        id: string;
        state: "pending" | "completed" | "failed";
    }[];
    readyToSave: boolean;
};

class SsePool {
    public spawn(): { url: string; push: (_: DownloadProgress) => void; finish: () => void } {
        return {
            url: "",
            push: (downloadProgress: DownloadProgress) => {
                console.log("Progress update pushed", downloadProgress);
            },
            finish: () => {},
        };
    }
}

export async function startDownloadPlaylistFromUrl(
    { url }: DownloadYoutubePlaylistRequest,
    db: Database,
    ssePool: SsePool
): Promise<DownloadYoutubePlaylistResponse> {
    ssePool = new SsePool(); // REMEMBER
    console.log(`Starting to download playlist from URL: ${url}`);

    const progressUpdate = ssePool.spawn();
    const songs = await fetchPlaylistMetadata(url);
    (async () => {
        await downloadPlaylistFromUrl(url, songs, db, progressUpdate.push);
        progressUpdate.finish();
    })();

    return {
        title: songs[0].playlist_title,
        songs: songs.map((video) => ({
            id: video.id,
            title: video.title,
            channel: video.channel,
            lengthSeconds: video.duration,
        })),
        progressUpdateUrl: progressUpdate.url,
    };
}
