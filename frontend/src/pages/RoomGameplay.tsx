import { Howl } from "howler";
import { useState, useEffect, useRef, useImperativeHandle, forwardRef } from "react";

import type { ClientToServerMessage, ClientRoomState } from "@guessthesong/dto";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Visualizer } from "../components/Visualizer";
import { dicebearUrl } from "../lib/avatar";

export type RoomGameplayRef = {
    restartTimerAndMusic: (musicUrl: string) => void;
    stopTimerAndMusic: () => void;
};

export const RoomGameplay = forwardRef<
    RoomGameplayRef,
    { roomState: ClientRoomState; sendMessage: (msg: ClientToServerMessage) => void }
>(function RoomGameplay({ roomState, sendMessage }, ref) {
    const [message, setMessage] = useState("");
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const [chatWidth, setChatWidth] = useState(256); // w-64 = 16rem = 256px
    const [isDragging, setIsDragging] = useState(false);
    const dividerRef = useRef<HTMLDivElement>(null);
    const lastUpdateRef = useRef(0);
    const [howl, setHowl] = useState<Howl | null>(null);

    const MIN_CHAT_WIDTH = 200;
    const MAX_CHAT_WIDTH = 500;

    if (!(roomState.state === "gameplay")) {
        throw new Error("Room state is not gameplay");
    }

    useImperativeHandle(
        ref,
        () =>
            ({
                restartTimerAndMusic: (musicUrl: string) => {
                    setElapsedTime(0);
                    setIsTimerRunning(true);

                    if (howl) {
                        howl.stop();
                        howl.unload();
                    }
                    setHowl(
                        new Howl({
                            src: [musicUrl],
                            autoplay: true,
                            loop: true,
                            onload: () => console.log("Audio loaded successfully"),
                            onloaderror: (id, error) =>
                                console.error("Audio load error:", { id, error }),
                            onplayerror: (id, error) =>
                                console.error("Audio play error:", { id, error }),
                        })
                    );
                },
                stopTimerAndMusic: () => {
                    setIsTimerRunning(false);
                    if (howl) {
                        howl.stop();
                    }
                },
            }) satisfies RoomGameplayRef
    );

    useEffect(() => {
        lastUpdateRef.current = Date.now();
        const interval = setInterval(() => {
            if (isTimerRunning) {
                setElapsedTime((prev) => prev + 0.05);
            }
        }, 50);
        return () => clearInterval(interval);
    }, [isTimerRunning]);

    useEffect(() => {
        return () => {
            if (howl) {
                howl.stop();
                howl.unload();
            }
        };
    }, [howl]);

    const commonEmojis = ["😀", "😂", "😍", "🎉", "🔥", "👍", "💯", "🎵", "🎸", "🎤"];

    const handleSend = () => {
        if (message.trim()) {
            sendMessage({
                type: "chat",
                text: message,
            });
            setMessage("");
        }
    };

    const handleReaction = (emoji: string) => {
        sendMessage({
            type: "reaction",
            emoji: emoji,
        });
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!dividerRef.current) return;
        setIsDragging(true);
        dividerRef.current.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDragging) return;
        const viewport = document.documentElement;
        const rightEdge = viewport.clientWidth;
        const newWidth = rightEdge - e.clientX - 16; // 16px for right padding
        setChatWidth(Math.max(MIN_CHAT_WIDTH, Math.min(newWidth, MAX_CHAT_WIDTH)));
    };

    const handlePointerUp = () => {
        setIsDragging(false);
    };

    return (
        <div className="flex flex-col flex-1 bg-gray-900">
            {/* Main gameplay area */}
            <div className="flex flex-1">
                {/* Left pane */}
                <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col p-4 gap-2">
                    <button
                        onClick={() => sendMessage({ type: "skip" })}
                        className="w-full px-4 py-2 border border-yellow-600 bg-transparent hover:bg-yellow-900/30 text-yellow-400 text-sm rounded transition"
                    >
                        Skip round
                    </button>
                    <button
                        onClick={() => sendMessage({ type: "stop" })}
                        className="w-full px-4 py-2 border border-red-600 bg-transparent hover:bg-red-900/30 text-red-400 text-sm rounded transition"
                    >
                        Stop game
                    </button>
                </div>

                {/* Center pane */}
                <div className="flex-1 bg-gray-900 flex flex-col">
                    {/* Title bar */}
                    <div className="flex items-center justify-center p-8 border-b border-gray-700">
                        <h1 className="text-4xl font-bold text-white tracking-[0.5em]">
                            {roomState.titleHint}
                        </h1>
                    </div>

                    {/* Main content area */}
                    <div className="flex-1 flex items-center justify-center">
                        <Visualizer howl={howl} />
                    </div>

                    {/* Progress bar */}
                    <div className="bg-gray-800 border-t border-gray-700 p-4">
                        <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                            <div
                                className="bg-blue-500 h-full"
                                style={{
                                    width: `${(elapsedTime / roomState.options.roundDurationSeconds) * 100}%`,
                                    transition: "width 0.05s linear",
                                }}
                            ></div>
                        </div>
                    </div>
                </div>

                {/* Draggable divider */}
                <div
                    ref={dividerRef}
                    data-testid="chat-divider"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    className={`w-1 bg-gray-700 hover:bg-blue-500 transition-colors ${
                        isDragging ? "bg-blue-500" : ""
                    } cursor-col-resize select-none`}
                ></div>

                {/* Right pane */}
                <div
                    style={{ width: `${chatWidth}px` }}
                    className="bg-gray-800 border-l border-gray-700 flex flex-col"
                >
                    {/* Title */}
                    <div className="p-4 border-b border-gray-700">
                        <h2 className="text-lg font-bold text-white">Chat/Guess</h2>
                    </div>

                    {/* Chat messages area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {roomState.chat.map((msg, idx) => (
                            <div key={idx} className="text-sm">
                                <span className="font-semibold text-blue-400">{msg.author}:</span>
                                <span className="text-gray-300 ml-2">{msg.text}</span>
                            </div>
                        ))}
                    </div>

                    {/* Input bar */}
                    <div className="p-4 border-t border-gray-700 flex flex-col gap-2">
                        {/* Emoji picker dropdown */}
                        {showEmojiPicker && (
                            <div className="flex flex-wrap gap-2 p-2 bg-gray-700 rounded mb-2">
                                {commonEmojis.map((emoji) => (
                                    <button
                                        key={emoji}
                                        onClick={() => {
                                            setMessage(message + emoji);
                                            setShowEmojiPicker(false);
                                        }}
                                        className="text-2xl hover:scale-125 transition"
                                    >
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Input controls */}
                        <div className="flex gap-2 min-w-0">
                            {/* Emoji picker button */}
                            <button
                                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                className="shrink-0 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded transition text-lg"
                            >
                                😊
                            </button>

                            {/* Input field */}
                            <input
                                type="text"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                                placeholder="Chat or guess here"
                                className="flex-1 min-w-0 px-3 py-2 bg-gray-700 text-white placeholder-gray-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            {/* Send button */}
                            <button
                                onClick={handleSend}
                                className="shrink-0 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition font-semibold"
                            >
                                Send
                            </button>
                        </div>

                        {/* Reaction buttons */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleReaction("👍")}
                                className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 rounded transition text-2xl"
                            >
                                👍
                            </button>
                            <button
                                onClick={() => handleReaction("👎")}
                                className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 rounded transition text-2xl"
                            >
                                👎
                            </button>
                            <button
                                onClick={() => handleReaction("🙌")}
                                className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 rounded transition text-2xl"
                            >
                                🙌
                            </button>
                            <button
                                onClick={() => handleReaction("🤘")}
                                className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 rounded transition text-2xl"
                            >
                                🤘
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Player cards bar at the bottom */}
            <div className="bg-gray-800 border-t border-gray-700 p-4">
                <div className="flex gap-4 overflow-x-auto">
                    {roomState.players.map((player) => (
                        <div
                            key={player.name}
                            className="flex flex-col items-center gap-2 p-4 bg-gray-700 rounded-lg min-w-max hover:bg-gray-600 transition"
                        >
                            {/* Avatar emoji */}
                            <img
                                src={dicebearUrl(player.avatarStyle, player.avatarSeed)}
                                alt={`${player.name} avatar`}
                                className="h-16 w-16 rounded-full border"
                            />

                            {/* Username */}
                            <div className="font-semibold text-white text-center">
                                {/* TODO: make the reaction a proper speech bubble or similar */}
                                {player.reaction ? player.reaction : player.name}
                            </div>

                            {/* Points */}
                            <div className="text-yellow-400 font-bold">{player.points} pts</div>

                            {/* Status */}
                            <div
                                className={`text-sm font-semibold ${
                                    player.done ? "text-green-400" : "text-blue-400"
                                }`}
                            >
                                {player.done ? "Finished" : "Guessing"}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Leaderboard Dialog */}
            <Dialog open={roomState.leaderboardOpen}>
                <DialogContent>
                    <DialogTitle>Leaderboard</DialogTitle>
                    <div className="space-y-2">
                        {roomState.players
                            .sort((a, b) => b.points - a.points)
                            .map((player, index) => (
                                <div
                                    key={player.name}
                                    className="flex items-center justify-between p-3 bg-gray-800 rounded-lg"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg font-bold text-yellow-400 w-6">
                                            {index + 1}
                                        </span>
                                        <img
                                            src={dicebearUrl(player.avatarStyle, player.avatarSeed)}
                                            alt={`${player.name} avatar`}
                                            className="h-16 w-16 rounded-full border"
                                        />
                                        <span className="text-white font-semibold">
                                            {player.name}
                                        </span>
                                    </div>
                                    <span className="text-lg font-bold text-yellow-400">
                                        {player.points} pts
                                    </span>
                                </div>
                            ))}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
});
