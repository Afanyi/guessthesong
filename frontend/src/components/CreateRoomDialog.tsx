import { useState } from "react";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tooltipped } from "./Tooltipped";
import { CreateRoomRequest, CreateRoomResponse } from "@guessthesong/dto";
import { PLAYLISTS } from "@guessthesong/dto";
import { useApiRequest } from "@/hooks/useApiRequest";

export function CreateRoomDialog({
    isOpen,
    requestClose,
    onCreated,
}: {
    isOpen: boolean;
    requestClose: () => void;
    onCreated: (room: CreateRoomResponse) => void;
}) {
    const { apiRequest } = useApiRequest();
    const [name, setName] = useState("");
    const [playlistName, setPlaylistName] = useState("");
    const [password, setPassword] = useState<string | null>(null);
    const [numberOfRounds, setNumberOfRounds] = useState(5);
    const [roundTime, setRoundTime] = useState(30);
    const [inProgress, setInProgress] = useState(false);

    const whyCantSubmit = [
        name.length === 0 && "Room name is required",
        playlistName.length === 0 && "Playlist is required",
        numberOfRounds <= 0 && "Number of rounds must be > 0",
        roundTime <= 0 && "Round time must be > 0",
        inProgress && "Currently creating...",
    ].filter(Boolean);

    const submit = async () => {
        const payload: CreateRoomRequest = {
            name,
            playlistName,
            password: password ?? undefined,
            numberOfRounds,
            roundTime,
            ownerPlayerName: "TODO",
        };
        const room = await apiRequest<CreateRoomRequest, CreateRoomResponse>("/room", "POST", {
            payload,
            setInProgress,
        });
        onCreated(room);
        requestClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={requestClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create Room</DialogTitle>
                    <DialogDescription>Set up a new game room.</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div>
                        <Label htmlFor="name">Room Name</Label>
                        <Input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && whyCantSubmit.length === 0) {
                                    submit();
                                }
                            }}
                            placeholder="e.g., Friday Night Hits"
                            disabled={inProgress}
                            autoFocus
                        />
                    </div>

                    <div>
                        <Label htmlFor="playlistName">Playlist</Label>
                        <Select
                            value={playlistName}
                            onValueChange={setPlaylistName}
                            disabled={inProgress}
                        >
                            <SelectTrigger id="playlistName">
                                <SelectValue placeholder="Select a playlist" />
                            </SelectTrigger>
                            <SelectContent>
                                {PLAYLISTS.map((playlist) => (
                                    <SelectItem key={playlist.name} value={playlist.name}>
                                        {playlist.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label htmlFor="password">Password (optional)</Label>
                        <Input
                            id="password"
                            type="text"
                            value={password ?? ""}
                            onChange={(e) => setPassword(e.target.value || null)}
                            placeholder="Leave empty for public room"
                            disabled={inProgress}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="numberOfRounds">Rounds</Label>
                            <Input
                                id="numberOfRounds"
                                type="number"
                                min={1}
                                value={numberOfRounds}
                                onChange={(e) => setNumberOfRounds(Number(e.target.value))}
                                disabled={inProgress}
                            />
                        </div>
                        <div>
                            <Label htmlFor="roundTime">Round Time (sec)</Label>
                            <Input
                                id="roundTime"
                                type="number"
                                min={5}
                                value={roundTime}
                                onChange={(e) => setRoundTime(Number(e.target.value))}
                                disabled={inProgress}
                            />
                        </div>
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
