import { ClientToServerMessage, ServerToClientMessage } from "@guessthesong/dto";

export function handleRoomWebsocket(
    send: (_: ServerToClientMessage) => Promise<void>,
    roomId: string
): (_: ClientToServerMessage) => void {
    const chat: Array<{ author: string; text: string }> = [];

    const options = {
        name: roomId,
        numberOfRounds: 10,
        roundTime: 60,
        ownerPlayerName: "PLACEHOLDER unknown", // FIXME: set this dynamically
        playlistName: "PLACEHOLDER Christmas",
    };

    console.log(`Client connected to room ${roomId}, sending game state`);
    send({
        type: "roomState",
        roomState: {
            state: "lobby",
            options,
            chat,
            players: [{ name: "Alice" }, { name: "Bob" }], // FIXME: set this dynamically
        },
    });

    return (msg) => {
        if (msg.type === "chat") {
            chat.push({ author: "Player", text: msg.text });
            send({
                type: "roomState",
                roomState: {
                    state: "lobby",
                    options,
                    chat,
                    players: [{ name: "Alice" }, { name: "Bob" }], // FIXME: set this dynamically
                },
            });
        }
    };
}
