import { WebSocket, RawData } from "ws";
import { ClientMessage } from "dto";

export function handleRoomWebsocket(ws: WebSocket, roomId: string) {
  console.log(`Client connected to room ${roomId}`);

  ws.on("message", (data: RawData) => {
    let message: ClientMessage;
    try {
      message = ClientMessage.parse(JSON.parse(data.toString()));
    } catch (error) {
      console.error(`Invalid message from room ${roomId}:`, error);
      return;
    }

    console.log(`Received message in room ${roomId}:`, message);
  });
}
