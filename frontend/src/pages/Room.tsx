import type { ClientMessage, ServerMessage } from "@guessthesong/dto";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

async function openWebsocket(
    roomId: string,
    onMessage: (msg: ServerMessage) => void
): Promise<(msg: ClientMessage) => void> {
    const ws = new WebSocket(`ws://localhost:3000/room/${roomId}/ws`);
    await new Promise((resolve) => {
        ws.onopen = resolve;
    });

    ws.onmessage = (event) => {
        onMessage(JSON.parse(event.data));
    };

    return (msg: ClientMessage) => {
        console.log(msg);
        ws.send(JSON.stringify(msg));
    };
}

function RoomInner({
    sendMessage,
    gameState,
}: {
    sendMessage: (msg: ClientMessage) => void;
    gameState: ServerMessage;
}) {
    const [chatMessage, setChatMessage] = useState("");

    const handleSendMessage = () => {
        if (!chatMessage.trim() || !sendMessage) return;

        const msg: ClientMessage = {
            type: "chat",
            text: chatMessage,
        };

        sendMessage(msg);
        setChatMessage("");
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <main className="flex-1 flex flex-col p-4">
                <div className="max-w-4xl mx-auto w-full h-full flex flex-col">
                    <div className="flex-1 bg-gray-50 rounded-lg border border-gray-300 p-4 mb-4 overflow-y-auto">
                        <div className="space-y-2">
                            {gameState.chat.length === 0 ? (
                                <div className="text-gray-500 text-center py-8">
                                    No messages yet
                                </div>
                            ) : (
                                gameState.chat.map((msg, idx) => (
                                    <div key={idx} className="text-sm">
                                        <span className="font-semibold text-blue-600">
                                            {msg.author}:
                                        </span>{" "}
                                        <span className="text-gray-800">{msg.text}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Input
                            value={chatMessage}
                            onChange={(e) => setChatMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type your message..."
                            disabled={!sendMessage}
                        />
                        <Button onClick={handleSendMessage} disabled={!sendMessage}>
                            Send
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
}

export function Room() {
    const { roomId } = useParams();
    if (!roomId) {
        throw new Error("roomId must always be present in the URL");
    }

    const [gameState, setGameState] = useState<ServerMessage | null>(null);
    const [sendMessage, setSendMessage] = useState<((msg: ClientMessage) => void) | null>(null);

    useEffect(() => {
        openWebsocket(roomId, (msg) => {
            console.log("Server sent WS message ", msg);
            setGameState(msg);
        }).then((x) => setSendMessage(() => x));
    }, [roomId]);

    if (!sendMessage) return "Connecting to server...";
    if (!gameState) return "Waiting for initial game state...";
    return <RoomInner sendMessage={sendMessage} gameState={gameState} />;
}
