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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tooltipped } from "./Tooltipped";

import type { DbRoom } from "@guessthesong/dto";
import { fetchUserIdByUsername } from "@/api/user";
import { joinRoomApi } from "@/api/joinRoom";

export function JoinRoomDialog({
    isOpen,
    room,
    requestClose,
}: {
    isOpen: boolean;
    room: DbRoom | null;
    requestClose: () => void;
}) {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [resolvedUserId, setResolvedUserId] = useState<string | null>(null);
    const [inProgress, setInProgress] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) return;
        setUsername("");
        setPassword("");
        setResolvedUserId(null);
        setError(null);
        setInProgress(false);
    }, [isOpen, room?.id]);

    const requiresPin = (room as any)?.pin != null;

    const whyCantSubmit = useMemo(() => {
        const issues: string[] = [];
        if (!room) issues.push("No room selected");
        if (username.trim().length === 0) issues.push("Please enter a username");
        if (requiresPin && password.trim().length === 0) issues.push("Password required");
        if (inProgress) issues.push("Currently joining...");
        return issues;
    }, [room, username, password, requiresPin, inProgress]);

    const submit = async () => {
        if (!room) return;

        try {
            setInProgress(true);
            setError(null);

            const userId = await fetchUserIdByUsername(username.trim());
            setResolvedUserId(userId);

            const wsToken = await joinRoomApi(room.id, {
                userId,
                password: requiresPin ? password.trim() : undefined,
            });

            sessionStorage.setItem(`wsToken:${room.id}`, wsToken);

            navigate(`/room/${room.id}`, { state: { wsToken } });
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to join room");
        } finally {
            setInProgress(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={requestClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Join Room</DialogTitle>
                    <DialogDescription>{room?.name ?? ""}</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {error && (
                        <div className="rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div>
                        <Label htmlFor="username">Username</Label>
                        {resolvedUserId && (
                            <div className="text-xs text-muted-foreground">{resolvedUserId}</div>
                        )}

                        <Input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => {
                                setUsername(e.target.value);
                                setResolvedUserId(null);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && whyCantSubmit.length === 0) submit();
                            }}
                            placeholder="e.g., Alice"
                            disabled={inProgress || !room}
                            autoFocus
                        />
                    </div>

                    {requiresPin && (
                        <div>
                            <Label htmlFor="password">Room Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && whyCantSubmit.length === 0) submit();
                                }}
                                placeholder="Enter the room password"
                                disabled={inProgress || !room}
                            />
                        </div>
                    )}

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
                                Join
                            </Button>
                        </Tooltipped>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
