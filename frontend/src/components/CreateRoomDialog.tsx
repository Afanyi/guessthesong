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
import { Tooltipped } from "./Tooltipped";
import { CreateRoomRequest, CreateRoomResponse } from "@guessthesong/dto";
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
    const [theme, setTheme] = useState("");
    const [password, setPassword] = useState<string | null>(null);
    const [numberOfRounds, setNumberOfRounds] = useState(5);
    const [roundTime, setRoundTime] = useState(30);
    const [inProgress, setInProgress] = useState(false);

    const whyCantSubmit = [
        name.length === 0 && "Room name is required",
        theme.length === 0 && "Theme is required",
        numberOfRounds <= 0 && "Number of rounds must be > 0",
        roundTime <= 0 && "Round time must be > 0",
        inProgress && "Currently creating...",
    ].filter(Boolean);

    const submit = async () => {
        const payload: CreateRoomRequest = {
            name,
            theme,
            password: password ?? null,
            numberOfRounds,
            roundTime,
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
                        <Label htmlFor="theme">Theme</Label>
                        <Input
                            id="theme"
                            type="text"
                            value={theme}
                            onChange={(e) => setTheme(e.target.value)}
                            placeholder="e.g., 2000s Pop"
                            disabled={inProgress}
                        />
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
