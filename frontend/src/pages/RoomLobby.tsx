import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ClientToServerMessage, ClientRoomState } from "@guessthesong/dto";
import { useState } from "react";

export function RoomLobby({
    sendMessage,
    roomState,
}: {
    sendMessage: (msg: ClientToServerMessage) => void;
    roomState: ClientRoomState;
}) {
    const [chatMessage, setChatMessage] = useState("");

    const handleSendMessage = () => {
        if (!chatMessage.trim() || !sendMessage) return;

        const msg: ClientToServerMessage = {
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
                            {roomState.chat.length === 0 ? (
                                <div className="text-gray-500 text-center py-8">
                                    No messages yet
                                </div>
                            ) : (
                                roomState.chat.map((msg, idx) => (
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

                    <div className="flex gap-2 mb-4">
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

                    <div className="flex gap-2">
                        <Button
                            onClick={() => {
                                const msg: ClientToServerMessage = {
                                    type: "start",
                                };
                                sendMessage(msg);
                            }}
                            disabled={!sendMessage}
                            variant="default"
                        >
                            Start Game
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
}
