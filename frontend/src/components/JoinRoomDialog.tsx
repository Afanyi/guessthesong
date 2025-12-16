import { useState } from "react";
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
import { JoinRoomRequest, JoinRoomResponse, Room } from "@guessthesong/dto";
import { useApiRequest, ApiError } from "@/useApiRequest";
import { toast } from "sonner";

export function JoinRoomDialog({
    isOpen,
    room,
    requestClose,
}: {
    isOpen: boolean;
    room: Room;
    requestClose: () => void;
}) {
    const { apiRequest } = useApiRequest();
    const [playerName, setPlayerName] = useState("");
    const [password, setPassword] = useState("");
    const [inProgress, setInProgress] = useState(false);
    const [error, setError] = useState<string>("");
    const navigate = useNavigate();

    const whyCantSubmit = [
        playerName.length === 0 && "Please enter a player name",
        room.password && password.length === 0 && "Please enter the room password",
        inProgress && "Currently joining...",
    ].filter(Boolean);

    const submit = async () => {
        setError("");
        const payload: JoinRoomRequest = { playerName };
        if (room.password) {
            payload.password = password;
        }
        try {
            await apiRequest<JoinRoomRequest, JoinRoomResponse>(`/room/${room.id}/player`, "POST", {
                payload,
                setInProgress,
            });
            navigate(`/room/${room.id}`);
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message);
                if (err.statusCode === 401) {
                    // Password validation error - keep dialog open
                    setPassword("");
                }
            } else {
                setError("An unexpected error occurred");
            }
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={requestClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Join Room</DialogTitle>
                    <DialogDescription>{room.name}</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {error && (
                        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 border border-red-200">
                            {error}
                        </div>
                    )}
                    
                    <div>
                        <Label htmlFor="playerName">Player Name</Label>
                        <Input
                            id="playerName"
                            type="text"
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && whyCantSubmit.length === 0) {
                                    submit();
                                }
                            }}
                            placeholder="Enter your name"
                            disabled={inProgress}
                            autoFocus
                        />
                    </div>

                    {room.password && (
                        <div>
                            <Label htmlFor="password">Room Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && whyCantSubmit.length === 0) {
                                        submit();
                                    }
                                }}
                                placeholder="Enter the room password"
                                disabled={inProgress}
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
