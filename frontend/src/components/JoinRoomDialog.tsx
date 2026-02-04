import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import type { DbRoom, JoinRoomRequest, JoinRoomResponse } from "@guessthesong/dto";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltipped } from "./Tooltipped";
import { useApiRequest } from "@/hooks/useApiRequest";
import { routes } from "@/utils/routes";
import { useAuth } from "@/providers/AuthProvider";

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
    const { apiRequest } = useApiRequest();

    const { user: authUser, isLoggedIn } = useAuth();
    const username = authUser?.username ?? "";

    const [password, setPassword] = useState("");
    const [inProgress, setInProgress] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) return;
        setPassword("");
        setError(null);
        setInProgress(false);

        // NOTE: current implementation hard locks for unauthenticated users: dialog should not be usable when logged out
        if (!isLoggedIn) {
            requestClose();
            navigate(routes.login);
        }
    }, [isOpen, room?.id, isLoggedIn, navigate, requestClose]);

    const requiresPin = (room as any)?.pin != null;

    const whyCantSubmit = useMemo(() => {
        const issues: string[] = [];
        if (!room) issues.push("No room selected");
        if (!isLoggedIn) issues.push("Please log in");
        if (requiresPin && password.trim().length === 0) issues.push("Password required");
        if (inProgress) issues.push("Currently joining...");
        return issues;
    }, [room, password, requiresPin, inProgress, isLoggedIn]);

    const submit = async () => {
        if (!room) return;
        if (!authUser?.id) {
            requestClose();
            navigate(routes.login);
            return;
        }

        const response = await apiRequest<JoinRoomRequest, JoinRoomResponse>(
            `/rooms/${room.id}/join`,
            "POST",
            {
                payload: {
                    userId: authUser.id,
                    playerName: username,
                    password: requiresPin ? password.trim() : undefined,
                },
                setInProgress,
            }
        );

        sessionStorage.setItem(`wsToken:${room.id}`, response.wsToken);
        navigate(`${routes.room}/${room.id}`, { state: { wsToken: response.wsToken } });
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

                        <Input
                            id="username"
                            type="text"
                            value={username}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && whyCantSubmit.length === 0) submit();
                            }}
                            placeholder="e.g., Alice"
                            disabled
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
