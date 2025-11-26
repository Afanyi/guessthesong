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

export function JoinRoomDialog({
  isOpen,
  roomName,
  onClose,
  onJoin,
}: {
  isOpen: boolean;
  roomName: string;
  onClose: () => void;
  onJoin: (playerName: string) => void;
}) {
  const [playerName, setPlayerName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const whyCantSubmit = [
    playerName.length === 0 && "Please enter a player name",
    isSubmitting && "Currently joining...",
  ].filter(Boolean);
  const submit = async () => {
    setIsSubmitting(true);
    try {
      await onJoin(playerName);
      setPlayerName("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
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
              placeholder="Enter your name"
              disabled={isSubmitting}
              autoFocus
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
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
