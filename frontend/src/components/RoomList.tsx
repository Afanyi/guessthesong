import { useState, useEffect } from "react";
import type { ListRoomsResponse } from "dto";
import { useApiRequest } from "@/useApiRequest";
import { JoinRoomDialog } from "./JoinRoomDialog";

export function RoomList() {
  const [rooms, setRooms] = useState<ListRoomsResponse>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
  const [selectedRoomName, setSelectedRoomName] = useState("");
  const { apiRequest } = useApiRequest();

  useEffect(() => {
    (async () => {
      const res = await apiRequest("/room", "GET", {
        setInProgress: setLoading,
      });
      setRooms(await res.json());
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return <div className="p-4">Loading rooms...</div>;
  }

  const handleJoinClick = (roomId: number, roomName: string) => {
    setSelectedRoom(roomId);
    setSelectedRoomName(roomName);
  };

  const handleJoinSubmit = async (playerName: string) => {
    if (selectedRoom === null) return;
    try {
      await apiRequest(`/room/${selectedRoom}/join`, "POST", {
        payload: { playerName },
      });
      // Reset dialog state
      setSelectedRoom(null);
      setSelectedRoomName("");
      // TODO: Navigate to room or update UI
    } catch (error) {
      console.error("Failed to join room:", error);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Game Rooms</h1>
      {rooms.length === 0 ? (
        <div className="text-sm text-gray-500">No rooms available</div>
      ) : (
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border border-gray-300 p-2 text-left">
                Room Name
              </th>
              <th className="border border-gray-300 p-2 text-center">
                Players
              </th>
              <th className="border border-gray-300 p-2 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room.id} className="hover:bg-gray-50">
                <td className="border border-gray-300 p-2">{room.name}</td>
                <td className="border border-gray-300 p-2 text-center">
                  {room.numPlayers}
                </td>
                <td className="border border-gray-300 p-2 text-center">
                  <button
                    onClick={() => handleJoinClick(room.id, room.name)}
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
        roomName={selectedRoomName}
        roomId={selectedRoom ?? undefined}
        onClose={() => {
          setSelectedRoom(null);
          setSelectedRoomName("");
        }}
        onJoin={handleJoinSubmit}
      />
    </div>
  );
}
