import { useEffect, useRef, useState } from "react";
import { youtubeLogin, fetchPlaylists, importPlaylists } from "../../api/youtubeApi";

import type {
    DownloadYoutubePlaylistRequest,
    DownloadYoutubePlaylistResponse,
    YoutubePlaylistDto,
} from "@guessthesong/dto";
import type { YoutubeImportResult } from "../../types/youtube";

import { YouTubePlaylistList } from "../../components/YouTubePlaylistList";
import {
    YouTubeStreamer,
    type YouTubeStreamerHandle,
    type YouTubeStreamerStatus,
} from "../../components/YouTubeStreamer";
import { GameVisualizer } from "../../components/GameVisualizer";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltipped } from "../../components/Tooltipped";
import { useApiRequest } from "@/hooks/useApiRequest";

const INITIAL_STATUS: YouTubeStreamerStatus = {
    hasTracks: false,
    isPlaying: false,
    isFinished: false,
    canPrev: false,
    canNext: false,
};

export default function YouTubeImportPage() {
    const { apiRequest } = useApiRequest();

    const [playlists, setPlaylists] = useState<YoutubePlaylistDto[]>([]);
    const [selected, setSelected] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<YoutubeImportResult | null>(null);
    const [playlistUrl, setPlaylistUrl] = useState<string>("");

    const [streamStatus, setStreamStatus] = useState<YouTubeStreamerStatus>(INITIAL_STATUS);

    const streamerRef = useRef<YouTubeStreamerHandle | null>(null);

    const [visualizerVariant, setVisualizerVariant] = useState<"bar" | "circle">("bar");

    const wasPlayingRef = useRef(false);

    const isExactlyOnePlaylistSelected = selected.length === 1;
    const selectedPlaylistId = isExactlyOnePlaylistSelected ? selected[0] : null;

    const toggle = (id: string) => {
        setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const urlIsMissing = !playlistUrl.trim();
    const whyCantDownload = [
        urlIsMissing && "Please enter a playlist URL",
        loading && "Wait until download is done",
    ].filter(Boolean);

    const downloadPlaylistUrl = async () => {
        await apiRequest<DownloadYoutubePlaylistRequest, DownloadYoutubePlaylistResponse>(
            "/download-youtube-playlist",
            "POST",
            {
                payload: { url: playlistUrl },
                setInProgress: setLoading,
            }
        );
    };

    const loadPlaylists = async () => {
        try {
            setError(null);
            setLoading(true);
            const data = await fetchPlaylists();
            setPlaylists(data);
        } catch (error) {
            console.error("Failed to fetch YouTube playlists:", error);
            setError("You must login with YouTube first.");
        } finally {
            setLoading(false);
        }
    };

    const handleImport = async () => {
        try {
            setError(null);
            setLoading(true);
            const res = await importPlaylists(selected);
            setResult(res);
        } catch {
            setError("Import failed.");
        } finally {
            setLoading(false);
        }
    };

    const handlePlay = async () => {
        if (!selectedPlaylistId) return;
        setError(null);
        await streamerRef.current?.playPlaylist(selectedPlaylistId);
    };

    const handleResume = async () => {
        // ✅ resume uses existing playlist queue in streamer
        setError(null);
        await streamerRef.current?.resume();
    };

    useEffect(() => {
        const justStarted = !wasPlayingRef.current && streamStatus.isPlaying;

        if (justStarted) {
            setVisualizerVariant((prev) => {
                const pick: "bar" | "circle" = Math.random() < 0.5 ? "bar" : "circle";
                return pick === prev ? (prev === "bar" ? "circle" : "bar") : pick;
            });
        }

        wasPlayingRef.current = streamStatus.isPlaying;
    }, [streamStatus.isPlaying]);

    const visualizerStatus = streamStatus.isPlaying
        ? "playing"
        : streamStatus.hasTracks && !streamStatus.isFinished
          ? "paused"
          : "idle";

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">YouTube Import</h2>

            <div className="flex gap-2">
                <Input
                    type="text"
                    placeholder="Playlist URL"
                    value={playlistUrl}
                    onChange={(e) => setPlaylistUrl(e.target.value)}
                    className="flex-1"
                />
                <Tooltipped text={whyCantDownload.join("\n")}>
                    <Button
                        type="button"
                        onClick={downloadPlaylistUrl}
                        disabled={whyCantDownload.length > 0}
                    >
                        Download
                    </Button>
                </Tooltipped>
            </div>

            <div className="flex flex-wrap gap-4">
                <Button type="button" onClick={youtubeLogin}>
                    Login with YouTube
                </Button>

                <Button
                    type="button"
                    variant="secondary"
                    onClick={loadPlaylists}
                    disabled={loading}
                >
                    Load Playlists
                </Button>

                <Button
                    type="button"
                    onClick={handleImport}
                    disabled={selected.length === 0 || loading}
                >
                    Import selected playlists
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    onClick={handlePlay}
                    disabled={!isExactlyOnePlaylistSelected || loading}
                    title={
                        !isExactlyOnePlaylistSelected
                            ? "Select exactly one playlist to play"
                            : "Play selected playlist"
                    }
                >
                    Play
                </Button>
            </div>

            {/* Streaming UI */}
            <div className="grid gap-4 md:grid-cols-[auto_1fr] items-start">
                <div className="w-full max-w-[520px] md:w-[50vw] md:max-w-[520px]">
                    <GameVisualizer
                        key={visualizerVariant}
                        status={visualizerStatus}
                        variant={visualizerVariant}
                        className="w-full"
                    />
                </div>

                <div className="flex flex-col gap-3">
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => streamerRef.current?.prev()}
                            disabled={!streamStatus.hasTracks || !streamStatus.canPrev}
                        >
                            Prev
                        </Button>

                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => streamerRef.current?.next()}
                            disabled={!streamStatus.hasTracks || !streamStatus.canNext}
                        >
                            Next
                        </Button>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => streamerRef.current?.pause()}
                            disabled={!streamStatus.isPlaying}
                        >
                            Pause
                        </Button>

                        {/* ✅ Continue / Resume */}
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleResume}
                            disabled={
                                !streamStatus.hasTracks ||
                                streamStatus.isPlaying ||
                                streamStatus.isFinished
                            }
                            title={
                                streamStatus.isFinished ? "Playback finished" : "Continue playback"
                            }
                        >
                            Continue
                        </Button>

                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => streamerRef.current?.stop()}
                            disabled={!streamStatus.hasTracks && !streamStatus.isPlaying}
                        >
                            Stop
                        </Button>
                    </div>

                    {streamStatus.isFinished && streamStatus.hasTracks && (
                        <p className="text-sm text-slate-400">Playback finished.</p>
                    )}
                </div>
            </div>

            {error && <p className="text-red-500">{error}</p>}

            {playlists.length > 0 && (
                <YouTubePlaylistList playlists={playlists} selected={selected} onToggle={toggle} />
            )}

            <YouTubeStreamer
                ref={streamerRef}
                onStatusChange={setStreamStatus}
                onError={(msg) => setError(msg)}
            />

            {result && (
                <div>
                    <h3 className="font-semibold">Import result</h3>
                    <ul>
                        <li>Imported playlists: {result.importedPlaylists}</li>
                        <li>Imported songs: {result.importedSongs}</li>
                        <li>Skipped duplicates: {result.skippedDuplicates}</li>
                    </ul>
                </div>
            )}
        </div>
    );
}
