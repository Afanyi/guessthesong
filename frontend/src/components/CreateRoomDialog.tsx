import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import type { DbRoom, PlaylistItem, ListPlaylistsResponse } from "@guessthesong/dto";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltipped } from "./Tooltipped";
import { createRoom } from "../api/rooms";
import { routes } from "@/utils/routes";
import { useAuth } from "@/providers/AuthProvider";
import { useApiRequest } from "@/hooks/useApiRequest";

function randomRoomCode() {
    return Math.floor(100000 + Math.random() * 900000);
}

export function CreateRoomDialog({
    isOpen,
    requestClose,
    onCreated,
}: {
    isOpen: boolean;
    requestClose: () => void;
    onCreated: (room: DbRoom) => void;
}) {
    const navigate = useNavigate();
    const { user: authUser, isLoggedIn } = useAuth();
    const username = authUser?.username ?? "";

    const [playlistId, setPlaylistId] = useState<string | null>(null);
    const [playlists, setPlaylists] = useState<PlaylistItem[]>([]);
    const [loadingPlaylists, setLoadingPlaylists] = useState(false);
    const [roundCount, setRoundCount] = useState(10);
    const [pin, setPin] = useState<string>("");

    const [error, setError] = useState<string | null>(null);

    const roomCode = useMemo(() => randomRoomCode(), [isOpen]);

    const [name, setName] = useState("");
    const [inProgress, setInProgress] = useState(false);
    const { apiRequest } = useApiRequest();

    // Reset state when opened or redirected due to not being logged in
    useEffect(() => {
        if (!isOpen) return;
        setError(null);
        setInProgress(false);

        if (!isLoggedIn) {
            requestClose();
            navigate(routes.login);
            return;
        }

        // Fetch available playlists
        (async () => {
            const response = await apiRequest<never, ListPlaylistsResponse>("/playlists", "GET", {
                setInProgress: setLoadingPlaylists,
            });
            setPlaylists(response.playlists);
            setPlaylistId(response.playlists[0].id);
        })();
    }, [isOpen, isLoggedIn, navigate, requestClose, apiRequest]);

    const whyCantSubmit = [
        !isLoggedIn && "Please log in",
        name.trim().length < 3 && "Room name must be at least 3 characters",
        roundCount <= 0 && "Round count must be > 0",
        pin.length === 0 && "PIN is required",
        pin.length > 0 &&
            (!/^\d+$/.test(pin) || Number(pin) > 9999) &&
            "PIN must be a number <= 9999",
        inProgress && "Currently creating...",
        playlistId === null && "Loading playlists...",
    ].filter(Boolean) as string[];

    const submit = async () => {
        if (playlistId === null) return;
        try {
            setInProgress(true);
            setError(null);

            if (!authUser?.id) {
                requestClose();
                navigate(routes.login);
                return;
            }

            const room = await createRoom({
                hostUserId: authUser.id,
                name: name.trim(),
                roomCode,
                pin: Number(pin),
                playlistId,
                roundCount,
                roomStatus: "open",
                roundDurationSeconds: 30,
            });

            onCreated(room);
            requestClose();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to create room");
        } finally {
            setInProgress(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={requestClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create Room</DialogTitle>
                    <DialogDescription>Set up a new game room.</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {error && (
                        <div className="rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div>
                        <Label htmlFor="username">Username</Label>
                        <Input
                            id="username"
                            type="text"
                            value={username}
                            onChange={() => {}}
                            placeholder="Enter your username"
                            disabled
                            autoFocus
                        />
                    </div>

                    <div>
                        <Label htmlFor="name">Room Name</Label>
                        <Input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Friday Night Hits"
                            disabled={inProgress}
                        />
                    </div>

                    <div>
                        <Label htmlFor="playlist">Playlist</Label>
                        <select
                            id="playlist"
                            value={playlistId}
                            onChange={(e) => setPlaylistId(e.target.value)}
                            disabled={inProgress || loadingPlaylists || playlists.length === 0}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                            {playlists.length === 0 ? (
                                <option value="">No playlists available</option>
                            ) : (
                                playlists.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                    </option>
                                ))
                            )}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="roundCount">Rounds</Label>
                            <Input
                                id="roundCount"
                                type="number"
                                min={1}
                                value={roundCount}
                                onChange={(e) => setRoundCount(Number(e.target.value))}
                                disabled={inProgress}
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="pin">PIN</Label>
                            <Input
                                id="pin"
                                type="number"
                                min={0}
                                max={9999}
                                value={pin}
                                onChange={(e) => setPin(e.target.value)}
                                placeholder="0 - 9999"
                                disabled={inProgress}
                            />
                            <p className="text-xs text-muted-foreground">
                                Leading zeros aren't preserved (e.g. “0007” becomes “7”).
                            </p>
                        </div>
                    </div>

                    <div>
                        <Label>Room Code</Label>
                        <div className="text-sm text-muted-foreground">{roomCode}</div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={requestClose}
                            disabled={inProgress}
                        >
                            Cancel
                        </Button>

                        <Tooltipped text={whyCantSubmit.join("\n")}>
                            <Button
                                type="button"
                                onClick={submit}
                                disabled={whyCantSubmit.length > 0}
                            >
                                Create
                            </Button>
                        </Tooltipped>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
