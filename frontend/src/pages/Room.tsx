import type { ClientMessage } from "dto";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

export function Room() {
  const { roomId } = useParams();

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:3000/room/${roomId}/ws`);

    ws.onopen = () => {
      console.log("WebSocket connected");

      // Send test ClientMessage (chat message)
      const testMessage: ClientMessage = {
        type: "chat",
        text: `Joined the game`,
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
  }, [roomId]);

  return <>Room {roomId} here</>;
}
