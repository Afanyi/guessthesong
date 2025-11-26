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
import type { ClientMessage } from "dto";

export function JoinRoomDialog({
  isOpen,
  roomName,
  onClose,
  onJoin,
  roomId,
}: {
  isOpen: boolean;
  roomName: string;
  onClose: () => void;
  onJoin: (playerName: string) => void;
  roomId?: number;
}) {
  const [playerName, setPlayerName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const whyCantSubmit = [
    playerName.length === 0 && "Please enter a player name",
    isSubmitting && "Currently joining...",
  ].filter(Boolean);

  const submit = async () => {
    setIsSubmitting(true);
    try {
      await onJoin(playerName);

      // Open WebSocket connection
      if (roomId) {
        const ws = new WebSocket(`ws://localhost:3000/room/${roomId}/ws`);

        ws.onopen = () => {
          console.log("WebSocket connected");

          // Send test ClientMessage (chat message)
          const testMessage: ClientMessage = {
            type: "chat",
            text: `${playerName} joined the game`,
          };

          ws.send(JSON.stringify(testMessage));
          console.log("Test message sent:", testMessage);
        };
        ws.onmessage = (event) => {
          console.log("Message from server:", event.data);
        };

        ws.onerror = (error) => {
          console.error("WebSocket error:", error);
        };

        ws.onclose = () => {
          console.log("WebSocket disconnected");
        };
      }

      setPlayerName("");

      // Navigate to room page
      if (roomId) {
        navigate(`/room/${roomId}`);
      }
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
              onKeyDown={(e) => {
                if (e.key === "Enter" && whyCantSubmit.length === 0) {
                  submit();
                }
              }}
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
