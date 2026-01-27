import { DownloadYoutubePlaylistRequest, DownloadYoutubePlaylistResponse } from "@guessthesong/dto";
import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";
import { fileURLToPath } from "url";

const execFileAsync = promisify(execFile);

// Path to the songs folder relative to backend/public/songs
const SONGS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/songs");

export async function downloadPlaylistFromUrl({
    url,
}: DownloadYoutubePlaylistRequest): Promise<
    DownloadYoutubePlaylistResponse | { statusCode: number; message: string }
> {
    console.log(`Starting to download playlist from URL: ${url}`);
    // Execute yt-dlp to download the playlist
    // Download as audio only (mp3 format)
    const { stdout } = await execFileAsync("yt-dlp", [
        "-x", // extract audio
        "--yes-playlist", // don't load just first song of playlist
        "--audio-format",
        "mp3",
        "-o",
        path.join(SONGS_DIR, "%(title)s.%(ext)s"),
        url,
    ]);

    console.log("Download successful:", stdout);
}
