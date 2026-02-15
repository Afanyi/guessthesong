import { Database } from "src/database";
import {
    DownloadYoutubePlaylistClientToServerMessage,
    DownloadYoutubePlaylistResponse,
    DownloadYoutubePlaylistServerToClientMessage,
} from "@guessthesong/dto";
import { playlist as playlistDb, song as songsDb } from "src/database/schema";
import { WsPool } from "src/services/WsPool";
import { Ytdlp } from "./Ytdlp";

export class YoutubePlaylistDownloader {
    constructor(
        private ytdlp: Ytdlp,
        private wsPool: WsPool,
        private db: Database
    ) {}

    private async writePlaylistToDatabase(
        playlistName: string,
        songs: { id: string; name: string }[]
    ) {
        const [{ id: playlistId }] = await this.db
            .insert(playlistDb)
            .values({ name: playlistName })
            .returning({ id: playlistDb.id });

        await this.db.insert(songsDb).values(
            songs.map((song) => ({
                filename: `${song.id}.mp3`,
                title: song.name,
                playlistId,
            }))
        );
    }

    public async startDownloadPlaylistFromUrl(
        url: string
    ): Promise<DownloadYoutubePlaylistResponse> {
        // First download metadata
        const metadata = await this.ytdlp.fetchMetadata(url);
        let downloadFinished = false;

        // Download playlist in background and notify client
        const downloadInBackground = async (
            wsSend: (_: DownloadYoutubePlaylistServerToClientMessage) => void
        ) => {
            await this.ytdlp.download(url, ({ id }) => {
                wsSend({ type: "videoDownloaded", id });
            });
            downloadFinished = true;
            wsSend({ type: "submitReady" });
        };

        // Once client submits, write to database
        const handleClientMessage = (msg: DownloadYoutubePlaylistClientToServerMessage) => {
            if (msg.type === "submit") {
                if (!downloadFinished) return;
                void (async () => {
                    await this.writePlaylistToDatabase(
                        metadata.name,
                        // Be careful to avoid filename injections here
                        metadata.songs.flatMap((song) => {
                            const clientSong = msg.songs.find((s) => s.id === song.id);
                            if (!clientSong) return [];
                            song.name = clientSong.newTitle;
                            return [song];
                        })
                    );
                    wsSend({ type: "submitSuccessful" });
                })().catch((err: unknown) => {
                    console.error("Failed to persist downloaded playlist", err);
                });
            } else if (
                msg.type === "dummy" // eslint-disable-line @typescript-eslint/no-unnecessary-condition
            ) {
                // TS exhaustiveness check only works with ≥ 2 cases
            } else {
                msg satisfies never;
            }
        };

        const { url: wsUrl, send: wsSend } = this.wsPool.spawn(
            DownloadYoutubePlaylistServerToClientMessage,
            DownloadYoutubePlaylistClientToServerMessage,
            handleClientMessage
        );
        void downloadInBackground(wsSend).catch((err: unknown) => {
            console.error("YouTube playlist download failed", err);
        });
        return { metadata, wsUrl };
    }
}

export function startDownloadPlaylistFromUrl(
    url: string,
    wsPool: WsPool,
    db: Database,
    ytdlp: Ytdlp
): Promise<DownloadYoutubePlaylistResponse> {
    const downloader = new YoutubePlaylistDownloader(ytdlp, wsPool, db);
    return downloader.startDownloadPlaylistFromUrl(url);
}
