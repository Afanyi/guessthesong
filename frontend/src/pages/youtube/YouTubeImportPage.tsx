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
import { PageShell } from "../../components/PageShell";
import { Card, CardContent } from "@/components/ui/card";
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
        <PageShell
            title="YouTube Import"
            description="Connect your YouTube account and import playlists to use in the game."
        >
            {/* Authentication & Actions */}
            <Card className="shadow-sm">
                <CardContent className="space-y-4 p-6">
                    <div className="space-y-2">
                        <h3 className="text-lg font-medium">Authentication</h3>
                        <p className="text-sm text-muted-foreground">
                            Connect to YouTube to access your playlists.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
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
                    </div>
                </CardContent>
            </Card>

            {/* Playlists */}
            {playlists.length > 0 && (
                <Card className="shadow-sm">
                    <CardContent className="space-y-4 p-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <h3 className="text-lg font-medium">Your Playlists</h3>
                                <p className="text-sm text-muted-foreground">
                                    {selected.length > 0
                                        ? `${selected.length} playlist${selected.length > 1 ? "s" : ""} selected`
                                        : "Select playlists to import or preview"}
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <Button
                                    type="button"
                                    onClick={handleImport}
                                    disabled={selected.length === 0 || loading}
                                    size="sm"
                                >
                                    Import Selected
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handlePlay}
                                    disabled={!isExactlyOnePlaylistSelected || loading}
                                    title={
                                        !isExactlyOnePlaylistSelected
                                            ? "Select exactly one playlist to preview"
                                            : "Preview selected playlist"
                                    }
                                    size="sm"
                                >
                                    Preview
                                </Button>
                            </div>
                        </div>

                        <YouTubePlaylistList
                            playlists={playlists}
                            selected={selected}
                            onToggle={toggle}
                        />
                    </CardContent>
                </Card>
            )}

            {/* Music Player */}
            {streamStatus.hasTracks && (
                <Card className="shadow-sm">
                    <CardContent className="space-y-4 p-6">
                        <div className="space-y-1">
                            <h3 className="text-lg font-medium">Music Player</h3>
                            <p className="text-sm text-muted-foreground">
                                Preview your playlist before importing.
                            </p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-[auto_1fr] items-start">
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
                                        size="sm"
                                    >
                                        ⏮ Prev
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => streamerRef.current?.next()}
                                        disabled={!streamStatus.hasTracks || !streamStatus.canNext}
                                        size="sm"
                                    >
                                        Next ⏭
                                    </Button>
                                </div>

                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => streamerRef.current?.pause()}
                                        disabled={!streamStatus.isPlaying}
                                        size="sm"
                                    >
                                        ⏸ Pause
                                    </Button>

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
                                            streamStatus.isFinished
                                                ? "Playback finished"
                                                : "Continue playback"
                                        }
                                        size="sm"
                                    >
                                        ▶ Continue
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={() => streamerRef.current?.stop()}
                                        disabled={
                                            !streamStatus.hasTracks && !streamStatus.isPlaying
                                        }
                                        size="sm"
                                    >
                                        ⏹ Stop
                                    </Button>
                                </div>

                                {streamStatus.isFinished && streamStatus.hasTracks && (
                                    <p className="text-sm text-muted-foreground">
                                        Playback finished.
                                    </p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Error Messages */}
            {error && (
                <Card className="shadow-sm border-red-300 bg-red-50">
                    <CardContent className="p-4">
                        <p className="text-sm text-red-700">{error}</p>
                    </CardContent>
                </Card>
            )}

            {/* Import Result */}
            {result && (
                <Card className="shadow-sm border-green-300 bg-green-50">
                    <CardContent className="space-y-3 p-6">
                        <h3 className="text-lg font-semibold text-green-900">Import Successful!</h3>
                        <div className="grid gap-2 text-sm text-green-800">
                            <div className="flex justify-between">
                                <span>Imported playlists:</span>
                                <span className="font-semibold">{result.importedPlaylists}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Imported songs:</span>
                                <span className="font-semibold">{result.importedSongs}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Skipped duplicates:</span>
                                <span className="font-semibold">{result.skippedDuplicates}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            <YouTubeStreamer
                ref={streamerRef}
                onStatusChange={setStreamStatus}
                onError={(msg) => setError(msg)}
            />
        </PageShell>
    );
}
