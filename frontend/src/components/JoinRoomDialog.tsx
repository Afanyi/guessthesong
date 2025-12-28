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
import { useApiRequest } from "@/hooks/useApiRequest";
import type { RoomJoinLocationState } from "@/pages/Room";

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
    const navigate = useNavigate();

    const whyCantSubmit = [
        playerName.length === 0 && "Please enter a player name",
        room.password && password.length === 0 && "Please enter the room password",
        inProgress && "Currently joining...",
    ].filter(Boolean);

    const submit = async () => {
        const { wsToken } = await apiRequest<JoinRoomRequest, JoinRoomResponse>(
            `/room/${room.id}/player`,
            "POST",
            {
                payload: {
                    playerName,
                    avatarEmoji: "🎉", // TODO: create emoji picker
                    password: room.password ? password : undefined,
                },
                setInProgress,
            }
        );
        navigate(`/room/${room.id}`, {
            state: { wsToken } satisfies RoomJoinLocationState,
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={requestClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Join Room</DialogTitle>
                    <DialogDescription>{room.name}</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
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
