import fs from "fs";
import path from "path";
import { createInterface } from "readline";
import { fileURLToPath } from "url";
import { spawn } from "child_process";
import { z } from "zod";

import { Database } from "src/database";
import { DownloadYoutubePlaylistRequest, DownloadYoutubePlaylistResponse } from "@guessthesong/dto";
import { songs as songsDb } from "src/database/schema";

const YtDlpVideo = z.object({
    id: z.string(),
    playlist_title: z.string(),
    title: z.string(),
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

/**
 * Downloads a YouTube playlist from the given URL using yt-dlp,
 * converts videos to mp3, saves them to the songs directory,
 * and inserts metadata into the database.
 * @param param0 The request object containing the playlist URL.
 * @param db The database instance to insert song metadata.
 * @returns A response indicating success or failure.
 */
export async function downloadPlaylistFromUrl(
    { url }: DownloadYoutubePlaylistRequest,
    db: Database
): Promise<DownloadYoutubePlaylistResponse | { statusCode: number; message: string }> {
    console.log(`Starting to download playlist from URL: ${url}`);

    const videos: YtDlpVideo[] = [];

    await spawnAndParseLines(
        "yt-dlp",
        [
            "--print-json", // Output video info as JSON lines
            "-i", // Ignore errors
            "-f", // Format
            "bestaudio/best", // Best audio only
            "-x", // Extract audio
            "--audio-format", // Audio format
            "mp3", // Convert to mp3
            "-o", // Output template
            path.join(SONGS_DIR, "%(id)s.%(ext)s"), // Save as SONGS_DIR/<video id>.mp3
            url,
        ],
        (line) => {
            try {
                const json = JSON.parse(line);
                const parsed = YtDlpVideo.parse(json);
                videos.push(parsed);
            } catch (error) {
                console.error("Failed to parse line:", line, error);
            }
        }
    );

    const downloadedVideos = videos.filter((video) =>
        fs.existsSync(path.join(SONGS_DIR, `${video.id}.mp3`))
    );

    if (downloadedVideos.length === 0) {
        return { statusCode: 500, message: "No mp3 files found after download" };
    }

    const playlistName = videos[0].playlist_title ?? "Unknown Playlist";

    console.log(
        `Downloaded playlist ${playlistName}: ${downloadedVideos.map((v) => v.title).join(", ")}`
    );

    try {
        await db.insert(songsDb).values(
            downloadedVideos.map((video) => ({
                externalId: `${video.id}.mp3`,
                source: "local",
                artist: "Unknown Artist",
                album: "Unknown Album",
                category: "Pop" as const,
                title: video.title,
                playlistName,
            }))
        );
    } catch (error) {
        console.error("Database insert error:", error);
        throw error;
    }
}
