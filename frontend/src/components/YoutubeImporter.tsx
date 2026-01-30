import { useState } from "react";

import type {
    DownloadYoutubePlaylistRequest,
    DownloadYoutubePlaylistResponse,
} from "@guessthesong/dto";

import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "./ui/label";
import { Tooltipped } from "@/components/Tooltipped";
import { routes } from "@/utils/routes";
import { useApiRequest } from "@/hooks/useApiRequest";

export function YoutubeImporter() {
    const { apiRequest } = useApiRequest();

    const [loading, setLoading] = useState(false);
    const [playlistUrl, setPlaylistUrl] = useState<string>("");

    const urlIsMissing = !playlistUrl.trim();

    const whyCantDownload = [
        urlIsMissing && "Please enter a playlist URL",
        loading && "Wait until download is done",
    ].filter(Boolean);

    const downloadPlaylistUrl = async () => {
        const playlist = await apiRequest<
            DownloadYoutubePlaylistRequest,
            DownloadYoutubePlaylistResponse
        >(routes.api.youtubeDownloadPlaylist, "POST", {
            payload: { url: playlistUrl },
            setInProgress: setLoading,
        });
        console.log("Downloaded playlist:", playlist);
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
                <Label htmlFor="playlistUrl">Playlist URL</Label>
                <Input
                    id="playlistUrl"
                    type="text"
                    placeholder="Playlist URL"
                    value={playlistUrl}
                    onChange={(e) => setPlaylistUrl(e.target.value)}
                    className="flex-1"
                />
            </CardContent>
            <CardFooter className="justify-between gap-3">
                <Tooltipped text={whyCantDownload.join("\n")}>
                    <Button
                        type="button"
                        onClick={downloadPlaylistUrl}
                        disabled={whyCantDownload.length > 0}
                    >
                        Download
                    </Button>
                </Tooltipped>
            </CardFooter>
        </Card>
    );
}
