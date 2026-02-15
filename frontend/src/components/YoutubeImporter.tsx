import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
    type DownloadYoutubePlaylistRequest,
    type DownloadYoutubePlaylistResponse,
    type NormalizeSongTitleRequest,
    type NormalizeSongTitleResponse,
    type DownloadYoutubePlaylistClientToServerMessage,
    DownloadYoutubePlaylistServerToClientMessage,
} from "@guessthesong/dto";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "./ui/label";
import { Tooltipped } from "@/components/Tooltipped";
import { useApiRequest } from "@/hooks/useApiRequest";
import { normalize } from "@/lib/songTitleNormalizer";

const localAiForNormalization = false;
const prefillPlaylistTableForNormalizationTesting = false;

const responseForTesting: DownloadYoutubePlaylistResponse = {
    wsUrl: "",
    metadata: {
        name: "my playlist",
        songs: [
            {
                id: "1",
                name: "Nightcore - Be Alive (Extended Mix)",
                lengthSeconds: 180,
                channel: "channel 1",
            },
            {
                id: "2",
                name: "Tilt - Invisible (Lost Tribe Vocal Mix) [1999]",
                lengthSeconds: 200,
                channel: "channel 2",
            },
            {
                id: "3",
                name: "Mesmerizing Midnight",
                lengthSeconds: 240,
                channel: "channel 3",
            },
        ],
    },
};

function EditableTable({
    initialResponse,
    submitClose,
}: {
    initialResponse: DownloadYoutubePlaylistResponse;
    submitClose: () => void;
}) {
    const { apiRequest } = useApiRequest();
    const wsRef = useRef<WebSocket | null>(null);
    const [playlist, setPlaylist] = useState<{
        name: string;
        songs: {
            id: string;
            originalTitle: string;
            lengthSeconds: number;
            channel: string;
            newTitle: string;
            markedForDeletion: boolean;
            downloadProgress: "pending" | "completed";
        }[];
    }>({
        ...initialResponse.metadata,
        songs: initialResponse.metadata.songs.map((song) => ({
            ...song,
            originalTitle: song.name,
            newTitle: song.name,
            markedForDeletion: false,
            downloadProgress: "pending",
        })),
    });
    const [submitReady, setSubmitReady] = useState(false);

    useEffect(() => {
        const handleMessage = (event: Event) => {
            try {
                const msg = DownloadYoutubePlaylistServerToClientMessage.parse(
                    JSON.parse((event as MessageEvent).data)
                );
                if (msg.type === "videoDownloaded") {
                    setPlaylist((prev) => ({
                        ...prev,
                        songs: prev.songs.map((song) =>
                            song.id === msg.id ? { ...song, downloadProgress: "completed" } : song
                        ),
                    }));
                } else if (msg.type === "submitReady") {
                    setSubmitReady(true);
                } else if (msg.type === "submitSuccessful") {
                    toast.success("Playlist saved!");
                    submitClose();
                } else {
                    msg satisfies never;
                }
            } catch (error) {
                console.error("Failed to parse WS message:", (event as MessageEvent).data, error);
            }
        };

        wsRef.current = new WebSocket(initialResponse.wsUrl);
        wsRef.current.addEventListener("message", handleMessage);
        return () => wsRef.current?.removeEventListener("message", handleMessage);
    }, [initialResponse.wsUrl, submitClose]);

    const handleNewTitleChange = (index: number, newTitle: string) => {
        const newPlaylist = { ...playlist };
        newPlaylist.songs[index].newTitle = newTitle;
        setPlaylist(newPlaylist);
    };

    const handleMarkForDeletion = (index: number, marked: boolean) => {
        const newPlaylist = { ...playlist };
        newPlaylist.songs[index].markedForDeletion = marked;
        setPlaylist(newPlaylist);
    };

    const [normalizationLoading, setNormalizationLoading] = useState(false);
    const handleNormalize = async () => {
        if (localAiForNormalization) {
            try {
                setNormalizationLoading(true);
                await Promise.all(
                    playlist.songs.map(async (song) => {
                        const newTitle = await normalize(song.originalTitle);
                        console.log("Normalized", song.originalTitle, "to", newTitle);
                        setPlaylist((p) => ({
                            ...p,
                            songs: p.songs.map((s) => (s == song ? { ...song, newTitle } : s)),
                        }));
                    })
                );
            } finally {
                setNormalizationLoading(false);
            }
        } else {
            const titles = playlist.songs.map((song) => song.originalTitle);
            const response = await apiRequest<
                NormalizeSongTitleRequest,
                NormalizeSongTitleResponse
            >("/normalize-song-title", "POST", {
                payload: { titles },
                setInProgress: setNormalizationLoading,
            });
            const newPlaylist = { ...playlist };
            newPlaylist.songs.forEach((song, index) => {
                song.newTitle = response.normalizedTitles[index];
            });
            setPlaylist(newPlaylist);
        }
    };

    const whyCantSubmit = [!submitReady && "Waiting for download to finish"].filter(Boolean);

    return (
        <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">{playlist.name}</h3>
                <Button
                    type="button"
                    variant="outline"
                    disabled={normalizationLoading}
                    onClick={handleNormalize}
                >
                    Normalize titles with AI
                </Button>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full">
                    <thead className="bg-muted border-b">
                        <tr>
                            <th className="px-4 py-2 text-center font-semibold"></th>
                            <th className="px-4 py-2 text-left font-semibold">Metadata</th>
                            <th className="px-4 py-2 text-left font-semibold">Title</th>
                            <th className="px-4 py-2 text-center font-semibold">Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        {playlist.songs.map((song, index) => (
                            <tr key={index} className="border-b hover:bg-accent transition-colors">
                                <td className="px-4 py-2 text-center text-sm">
                                    {song.downloadProgress === "pending" && "⏳"}
                                    {song.downloadProgress === "completed" && "✅"}
                                </td>
                                <td className="px-4 py-2 text-sm">
                                    <div>{song.channel}</div>
                                    <div className="text-muted-foreground">
                                        {Math.floor(song.lengthSeconds / 60)}:
                                        {String(song.lengthSeconds % 60).padStart(2, "0")}
                                    </div>
                                </td>
                                <td className="px-4 py-2">
                                    <div className="mb-2 text-sm text-muted-foreground">
                                        {song.originalTitle}
                                    </div>
                                    <Input
                                        type="text"
                                        value={song.newTitle}
                                        onChange={(e) =>
                                            handleNewTitleChange(index, e.target.value)
                                        }
                                        className="w-full"
                                    />
                                </td>
                                <td className="px-4 py-2 text-center">
                                    <input
                                        type="checkbox"
                                        checked={song.markedForDeletion}
                                        onChange={(e) =>
                                            handleMarkForDeletion(index, e.target.checked)
                                        }
                                        className="w-4 h-4 cursor-pointer"
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="mt-4">
                <Tooltipped text={whyCantSubmit.join("\n")}>
                    <Button
                        type="button"
                        onClick={() => {
                            const songs = playlist.songs
                                .filter((song) => !song.markedForDeletion)
                                .map((song) => ({
                                    id: song.id,
                                    newTitle: song.newTitle,
                                }));
                            wsRef.current?.send(
                                JSON.stringify({
                                    type: "submit",
                                    songs,
                                } satisfies DownloadYoutubePlaylistClientToServerMessage)
                            );
                        }}
                        disabled={whyCantSubmit.length > 0}
                    >
                        Submit
                    </Button>
                </Tooltipped>
            </div>
        </div>
    );
}

export function YoutubeImporter() {
    const { apiRequest } = useApiRequest();

    const [playlistUrl, setPlaylistUrl] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [metadata, setMetadata] = useState<DownloadYoutubePlaylistResponse | null>(
        prefillPlaylistTableForNormalizationTesting ? responseForTesting : null
    );

    const urlIsMissing = !playlistUrl.trim();

    const whyCantDownload = [
        urlIsMissing && "Please enter a playlist URL",
        loading && "Wait until download is done",
    ].filter(Boolean);

    const submitPlaylistUrl = async () => {
        const response = await apiRequest<
            DownloadYoutubePlaylistRequest,
            DownloadYoutubePlaylistResponse
        >("/download-youtube-playlist", "POST", {
            payload: { url: playlistUrl },
            setInProgress: setLoading,
        });
        setPlaylistUrl("");

        setMetadata(response);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>YouTube Playlist Importer</CardTitle>
                <CardDescription>
                    Import a YouTube playlist by entering its URL below.
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="playlistUrl">Playlist URL</Label>
                    <div className="flex gap-2">
                        <Input
                            id="playlistUrl"
                            type="text"
                            placeholder="Playlist URL"
                            value={playlistUrl}
                            disabled={loading}
                            onChange={(e) => setPlaylistUrl(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !urlIsMissing && !loading) {
                                    submitPlaylistUrl();
                                }
                            }}
                            className="flex-1"
                        />
                        <Tooltipped text={whyCantDownload.join("\n")}>
                            <Button
                                type="button"
                                onClick={submitPlaylistUrl}
                                disabled={whyCantDownload.length > 0}
                            >
                                Download
                            </Button>
                        </Tooltipped>
                    </div>
                </div>

                {metadata && (
                    <EditableTable
                        key={metadata.wsUrl} // reset table when playlist changes
                        initialResponse={metadata}
                        submitClose={() => setMetadata(null)}
                    />
                )}
            </CardContent>
        </Card>
    );
}
