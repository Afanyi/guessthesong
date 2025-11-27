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
import { JoinRoomRequest, JoinRoomResponse } from "@guessthesong/dto";
import { useApiRequest } from "@/useApiRequest";

export function JoinRoomDialog({
    isOpen,
    roomName,
    requestClose,
    roomId,
}: {
    isOpen: boolean;
    roomName: string;
    requestClose: () => void;
    roomId?: number;
}) {
    const { apiRequest } = useApiRequest();
    const [playerName, setPlayerName] = useState("");
    const [inProgress, setInProgress] = useState(false);
    const navigate = useNavigate();

    const whyCantSubmit = [
        playerName.length === 0 && "Please enter a player name",
        inProgress && "Currently joining...",
    ].filter(Boolean);

    const submit = async () => {
        const room = await apiRequest<JoinRoomRequest, JoinRoomResponse>(
            `/room/${roomId}/player`,
            "POST",
            {
                payload: { playerName },
                setInProgress,
            }
        );
        navigate(`/room/${room.id}`);
    };

    return (
        <Dialog open={isOpen} onOpenChange={requestClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Join Room</DialogTitle>
                    <DialogDescription>{roomName}</DialogDescription>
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
