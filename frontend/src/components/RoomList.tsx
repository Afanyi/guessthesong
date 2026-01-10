import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import type { DbRoom } from "@guessthesong/dto";
import { CreateRoomDialog } from "./CreateRoomDialog";
import { JoinRoomDialog } from "./JoinRoomDialog";
import { getRooms } from "../api/rooms";
import { routes } from "@/utils/routes";
import { useAuth } from "@/providers/AuthProvider";

export function RoomList() {
    const { isLoggedIn } = useAuth();
    const navigate = useNavigate();

    const [rooms, setRooms] = useState<DbRoom[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRoom, setSelectedRoom] = useState<DbRoom | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let alive = true;

        (async () => {
            try {
                setLoading(true);
                setError(null);

                const loadedRooms = await getRooms();
                if (!alive) return;

                setRooms(loadedRooms);
            } catch (e) {
                if (!alive) return;
                setError(e instanceof Error ? e.message : "Failed to load rooms");
            } finally {
                if (!alive) return;
                setLoading(false);
            }
        })();

        return () => {
            alive = false;
        };
    }, []);

    if (loading) {
        return <div className="p-4">Loading rooms...</div>;
    }

    return (
        <div className="p-4">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold">Game Rooms</h1>
                <button
                    onClick={() => {
                        if (!isLoggedIn) return navigate(routes.login);
                        setIsCreateOpen(true);
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded"
                >
                    Create Room
                </button>
            </div>

            {error && (
                <div className="mb-3 rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
                    {error}
                </div>
            )}

            {rooms.length === 0 ? (
                <div className="text-sm text-gray-500">No rooms available</div>
            ) : (
                <table className="w-full border-collapse border border-border">
                    <thead className="bg-muted text-foreground">
                        <tr>
                            <th className="border border-border p-2 text-left">Room Name</th>
                            <th className="border border-border p-2 text-center">Category</th>
                            <th className="border border-border p-2 text-center">Rounds</th>
                            <th className="border border-border p-2 text-center">Status</th>
                            <th className="border border-border p-2 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rooms.map((room) => (
                            <tr
                                key={room.id}
                                className="cursor-pointer bg-transparent text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                            >
                                <td className="border border-border p-2">{room.name}</td>
                                <td className="border border-border p-2 text-center">
                                    {room.category}
                                </td>
                                <td className="border border-border p-2 text-center">
                                    {room.roundCount}
                                </td>
                                <td className="border border-border p-2 text-center">
                                    {room.roomStatus}
                                </td>
                                <td className="border border-border p-2 text-center">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (!isLoggedIn) return navigate(routes.login);
                                            setSelectedRoom(room);
                                        }}
                                        className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-1 px-3 rounded"
                                    >
                                        Join
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <JoinRoomDialog
                isOpen={selectedRoom !== null}
                room={selectedRoom}
                requestClose={() => setSelectedRoom(null)}
            />

            <CreateRoomDialog
                isOpen={isCreateOpen}
                requestClose={() => setIsCreateOpen(false)}
                onCreated={(room) => setRooms((prev) => [room, ...prev])}
            />
        </div>
    );
}
