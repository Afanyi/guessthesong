import { ListRoomsResponse } from "dto";

export function listRooms(): ListRoomsResponse {
  return [
    { id: 1, name: "Room 1", numPlayers: 2 },
    { id: 2, name: "Room 2", numPlayers: 3 },
  ];
}
