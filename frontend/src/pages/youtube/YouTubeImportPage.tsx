import { useRef, useState } from "react";
import { youtubeLogin, fetchPlaylists, importPlaylists } from "../../api/youtubeApi";

import type { YoutubePlaylistDto } from "@guessthesong/dto";
import type { YoutubeImportResult } from "../../types/youtube";

import { YouTubePlaylistList } from "../../components/YouTubePlaylistList";
import {
    YouTubeStreamer,
    type YouTubeStreamerHandle,
    type YouTubeStreamerStatus,
} from "../../components/YouTubeStreamer";
import { GameVisualizer } from "../../components/GameVisualizer.tsx";

import { Button } from "@/components/ui/button";

const INITIAL_STATUS: YouTubeStreamerStatus = {
    hasTracks: false,
    isPlaying: false,
    isFinished: false,
    canPrev: false,
    canNext: false,
};

export default function YouTubeImportPage() {
    const [playlists, setPlaylists] = useState<YoutubePlaylistDto[]>([]);
    const [selected, setSelected] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<YoutubeImportResult | null>(null);

    const [streamStatus, setStreamStatus] = useState<YouTubeStreamerStatus>(INITIAL_STATUS);
    const streamerRef = useRef<YouTubeStreamerHandle | null>(null);

    const isExactlyOnePlaylistSelected = selected.length === 1;
    const selectedPlaylistId = isExactlyOnePlaylistSelected ? selected[0] : null;

    const toggle = (id: string) => {
        setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const loadPlaylists = async () => {
        try {
            setError(null);
            setLoading(true);
            const data = await fetchPlaylists();
            setPlaylists(data);
        } catch {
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

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">YouTube Import</h2>

            {/* Top actions */}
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

            {/* Streaming UI (no song info) */}
            <div className="grid gap-4 md:grid-cols-[1fr_auto] items-start">
                <GameVisualizer
                    status={
                        streamStatus.isPlaying
                            ? "playing"
                            : streamStatus.hasTracks && !streamStatus.isFinished
                                ? "paused"
                                : "idle"
                    }
                    variant="bar" // or "circle"
                    className="w-full"
                />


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

            {/* Error */}
            {error && <p className="text-red-500">{error}</p>}

            {/* Playlists */}
            {playlists.length > 0 && (
                <YouTubePlaylistList playlists={playlists} selected={selected} onToggle={toggle} />
            )}

            {/* Hidden streamer (audio only) */}
            <YouTubeStreamer
                ref={streamerRef}
                onStatusChange={setStreamStatus}
                onError={(msg) => setError(msg)}
            />

            {/* Import result */}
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
