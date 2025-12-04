import { ClientMessage, ServerMessage } from "@guessthesong/dto";

export function handleRoomWebsocket(
    send: (_: ServerMessage) => Promise<void>,
    roomId: string
): (_: ClientMessage) => void {
    const chat: Array<{ author: string; text: string }> = [];

    console.log(`Client connected to room ${roomId}, sending game state`);
    send({
        state: "lobby",
        players: ["Alice", "Bob"],
        chat,
    });

    return (msg) => {
        if (msg.type === "chat") {
            chat.push({ author: "Player", text: msg.text });
            send({
                state: "lobby",
                players: ["Alice", "Bob"],
                chat,
            });
        }
    };
}
