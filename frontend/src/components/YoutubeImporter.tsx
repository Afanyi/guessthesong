import { useEffect, useState, useRef } from "react";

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
import { routes } from "@/utils/routes";
import { useApiRequest } from "@/hooks/useApiRequest";

// const exampleInitialPlaylist = {
//     title: "my playlist",
//     songs: [
//         {
//             id: "1",
//             originalTitle: "Nightcore - Be Alive (Extended Mix)",
//             lengthSeconds: 180,
//             channel: "channel 1",
//             newTitle: "song 1",
//             markedForDeletion: false,
//         },
//         {
//             id: "2",
//             originalTitle: "Tilt - Invisible (Lost Tribe Vocal Mix) [1999]",
//             lengthSeconds: 200,
//             channel: "channel 2",
//             newTitle: "song 2",
//             markedForDeletion: false,
//         },
//         {
//             id: "3",
//             originalTitle: "Mesmerizing Midnight",
//             lengthSeconds: 240,
//             channel: "channel 3",
//             newTitle: "song 3",
//             markedForDeletion: false,
//         },
//     ],
// };

export function YoutubeImporter() {
    const { apiRequest } = useApiRequest();

    const [playlistUrl, setPlaylistUrl] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [wsUrl, setWsUrl] = useState<string | null>(null);
    const [submitReady, setSubmitReady] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);
    const [playlist, setPlaylist] = useState<{
        title: string;
        songs: {
            id: string;
            originalTitle: string;
            lengthSeconds: number;
            channel: string;
            newTitle: string;
            markedForDeletion: boolean;
            downloadProgress: "pending" | "completed";
        }[];
    } | null>(null);

    const urlIsMissing = !playlistUrl.trim();

    const whyCantDownload = [
        urlIsMissing && "Please enter a playlist URL",
        loading && "Wait until download is done",
    ].filter(Boolean);

    const submitPlaylistUrl = async () => {
        const response = await apiRequest<
            DownloadYoutubePlaylistRequest,
            DownloadYoutubePlaylistResponse
        >(routes.api.youtubeDownloadPlaylist, "POST", {
            payload: { url: playlistUrl },
            setInProgress: setLoading,
        });
        setPlaylistUrl("");

        setPlaylist({
            title: response.metadata.name,
            songs: response.metadata.songs.map((song) => ({
                id: song.id,
                originalTitle: song.name,
                lengthSeconds: 0,
                channel: "",
                newTitle: song.name,
                markedForDeletion: false,
                downloadProgress: "pending",
            })),
        });

        setWsUrl(response.wsUrl);
        setSubmitReady(false);
    };

    useEffect(() => {
        if (!wsUrl) return;

        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.addEventListener("message", (event) => {
            try {
                const msg = DownloadYoutubePlaylistServerToClientMessage.parse(
                    JSON.parse(event.data)
                );
                if (msg.type === "videoDownloaded") {
                    setPlaylist((prev) => {
                        if (!prev) return prev;
                        return {
                            ...prev,
                            songs: prev.songs.map((song) =>
                                song.id === msg.id
                                    ? { ...song, downloadProgress: "completed" }
                                    : song
                            ),
                        };
                    });
                } else if (msg.type === "submitReady") {
                    setSubmitReady(true);
                } else if (msg.type === "submitSuccessful") {
                    setPlaylist(null);
                } else {
                    msg satisfies never;
                }
            } catch (error) {
                console.error("Failed to parse WS message:", event.data, error);
            }
        });

        return () => ws.close();
    }, [wsUrl]);

    const handleNewTitleChange = (index: number, newTitle: string) => {
        if (!playlist) return;
        const newPlaylist = { ...playlist };
        newPlaylist.songs[index].newTitle = newTitle;
        setPlaylist(newPlaylist);
    };

    const handleMarkForDeletion = (index: number, marked: boolean) => {
        if (!playlist) return;
        const newPlaylist = { ...playlist };
        newPlaylist.songs[index].markedForDeletion = marked;
        setPlaylist(newPlaylist);
    };

    const handleNormalize = async () => {
        if (!playlist) return;
        const titles = playlist.songs.map((song) => song.originalTitle);
        const response = await apiRequest<NormalizeSongTitleRequest, NormalizeSongTitleResponse>(
            "/normalize-song-title",
            "POST",
            {
                payload: { titles },
            }
        );
        const newPlaylist = { ...playlist };
        newPlaylist.songs.forEach((song, index) => {
            song.newTitle = response.normalizedTitles[index];
        });
        setPlaylist(newPlaylist);
    };

    const handleSubmit = () => {
        if (!playlist || !wsRef.current) return;

        const songs = playlist.songs
            .filter((song) => !song.markedForDeletion)
            .map((song) => ({
                id: song.id,
                newTitle: song.newTitle,
            }));

        wsRef.current.send(
            JSON.stringify({
                type: "submit",
                songs,
            } satisfies DownloadYoutubePlaylistClientToServerMessage)
        );
    };

    const whyCantSubmit = [!submitReady && "Waiting for download to finish"].filter(Boolean);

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

                {playlist && (
                    <div className="mt-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">{playlist.title}</h3>
                            <Button type="button" variant="outline" onClick={handleNormalize}>
                                Normalize titles with AI
                            </Button>
                        </div>
                        <div className="overflow-x-auto border rounded-lg">
                            <table className="w-full">
                                <thead className="bg-gray-100 border-b">
                                    <tr>
                                        <th className="px-4 py-2 text-left font-semibold">
                                            Original title
                                        </th>
                                        <th className="px-4 py-2 text-left font-semibold">
                                            Channel
                                        </th>
                                        <th className="px-4 py-2 text-left font-semibold">
                                            Length
                                        </th>
                                        <th className="px-4 py-2 text-left font-semibold">Title</th>
                                        <th className="px-4 py-2 text-center font-semibold">
                                            Progress
                                        </th>
                                        <th className="px-4 py-2 text-center font-semibold">
                                            Delete
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {playlist.songs.map((song, index) => (
                                        <tr key={index} className="border-b hover:bg-gray-50">
                                            <td className="px-4 py-2 text-sm">
                                                {song.originalTitle}
                                            </td>
                                            <td className="px-4 py-2 text-sm">{song.channel}</td>
                                            <td className="px-4 py-2 text-sm">
                                                {Math.floor(song.lengthSeconds / 60)}:
                                                {String(song.lengthSeconds % 60).padStart(2, "0")}
                                            </td>
                                            <td className="px-4 py-2">
                                                <Input
                                                    type="text"
                                                    value={song.newTitle}
                                                    onChange={(e) =>
                                                        handleNewTitleChange(index, e.target.value)
                                                    }
                                                    className="w-full"
                                                />
                                            </td>
                                            <td className="px-4 py-2 text-center text-sm">
                                                {song.downloadProgress === "pending" && "⏳"}
                                                {song.downloadProgress === "completed" && "✅"}
                                            </td>
                                            <td className="px-4 py-2 text-center">
                                                <input
                                                    type="checkbox"
                                                    checked={song.markedForDeletion}
                                                    onChange={(e) =>
                                                        handleMarkForDeletion(
                                                            index,
                                                            e.target.checked
                                                        )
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
                                    onClick={handleSubmit}
                                    disabled={whyCantSubmit.length > 0}
                                >
                                    Submit
                                </Button>
                            </Tooltipped>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
