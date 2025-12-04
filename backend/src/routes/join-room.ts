import { JoinRoomRequest, Room } from "@guessthesong/dto";

export function joinRoom(request: JoinRoomRequest, roomId: string): Room {
    console.log(`Player joining room ${roomId}:`, request);
    return {
        id: roomId,
        name: "Room Name",
        players: [request.playerName],
        theme: "default",
        password: null,
        numberOfRounds: 5,
        roundTime: 60,
    };
}
