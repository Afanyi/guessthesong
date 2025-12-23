import { useState, useEffect } from "react";
import type { ListRoomsResponse, Room } from "@guessthesong/dto";
import { useApiRequest } from "@/hooks/useApiRequest";
import { JoinRoomDialog } from "./JoinRoomDialog";
import { CreateRoomDialog } from "./CreateRoomDialog";

export function RoomList() {
    const [rooms, setRooms] = useState<ListRoomsResponse>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const { apiRequest } = useApiRequest();

    useEffect(() => {
        (async () => {
            const rooms = await apiRequest<null, ListRoomsResponse>("/room", "GET", {
                setInProgress: setLoading,
            });
            setRooms(rooms);
        })();
    }, [apiRequest]);

    if (loading) {
        return <div className="p-4">Loading rooms...</div>;
    }

    return (
        <div className="p-4">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold">Game Rooms</h1>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded"
                >
                    Create Room
                </button>
            </div>
            {rooms.length === 0 ? (
                <div className="text-sm text-gray-500">No rooms available</div>
            ) : (
                <table className="w-full border-collapse border border-border">
                    <thead className="bg-muted text-foreground">
                        <tr>
                            <th className="border border-border p-2 text-left">Room Name</th>
                            <th className="border border-border p-2 text-center">Theme</th>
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
                                    {room.playlistName}
                                </td>
                                <td className="border border-border p-2 text-center">
                                    <button
                                        onClick={() => setSelectedRoom(room)}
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
                room={
                    selectedRoom ?? {
                        id: "",
                        name: "",
                        playlistName: "",
                        password: null,
                        numberOfRounds: 0,
                        roundTime: 0,
                        players: [],
                        ownerPlayerName: "",
                    }
                }
                requestClose={() => setSelectedRoom(null)}
            />

            <CreateRoomDialog
                isOpen={isCreateOpen}
                requestClose={() => setIsCreateOpen(false)}
                onCreated={(room) => {
                    // Prepend the newly created room to the list
                    setRooms((prev) => [room, ...prev]);
                }}
            />
        </div>
    );
}
