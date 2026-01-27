import { DownloadYoutubePlaylistRequest, DownloadYoutubePlaylistResponse } from "@guessthesong/dto";
import { spawn } from "child_process";
import { createInterface } from "readline";
import path from "path";
import { fileURLToPath } from "url";
import { Database } from "src/database";
import { songs as songsDb } from "src/database/schema";
import { z } from "zod";

const YtDlpVideo = z.object({
    id: z.string(),
    playlist_title: z.string(),
    title: z.string(),
});
type YtDlpVideo = z.infer<typeof YtDlpVideo>;

// Path to the songs folder relative to backend/public/songs
const SONGS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/songs");

async function spawnAndParseLines(
    binary: string,
    args: string[],
    callback: (line: string) => void
): Promise<void> {
    const process = spawn(binary, args, {
        stdio: ["ignore", "pipe", "pipe"],
    });

    const readline = createInterface({
        input: process.stdout,
    });

    return new Promise((resolve, reject) => {
        readline.on("line", callback);
        readline.on("close", resolve);
        process.on("error", reject);
    });
}

export async function downloadPlaylistFromUrl(
    { url }: DownloadYoutubePlaylistRequest,
    db: Database
): Promise<DownloadYoutubePlaylistResponse | { statusCode: number; message: string }> {
    console.log(`Starting to download playlist from URL: ${url}`);

    const videos: YtDlpVideo[] = [];

    await spawnAndParseLines(
        "yt-dlp",
        [
            "-x", // extract audio
            "--yes-playlist", // don't load just first song of playlist
            "-j", // emit JSON
            "--audio-format",
            "mp3",
            "-o",
            path.join(SONGS_DIR, "%(id)s.%(ext)s"),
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
    const playlistName = videos[0].playlist_title;

    console.log(`Downloaded playlist ${playlistName}: ${videos.map((v) => v.title).join(", ")}`);

    try {
        await db.insert(songsDb).values(
            videos.map((video) => ({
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
