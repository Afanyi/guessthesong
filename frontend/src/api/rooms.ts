import {
    createRoomSchema,
    updateRoomSchema,
    roomResponseSchema,
    roomsResponseSchema,
    type CreateRoom,
    type UpdateRoom,
} from "@guessthesong/dto";
import { getAccessToken } from "./joinRoom";
import { routes } from "@/utils/routes";

export async function getRooms() {
    const res = await fetch(routes.api.rooms);
    if (!res.ok) throw new Error("Failed to load rooms");
    return roomsResponseSchema.parse(await res.json()).rooms;
}

export async function createRoom(input: CreateRoom) {
    const token = getAccessToken();
    if (!token) throw new Error("Not authenticated");

    const dto = createRoomSchema.parse(input);

    const res = await fetch(routes.api.rooms, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to create room");

    return roomResponseSchema.parse(await res.json()).room;
}

export async function getRoomById(id: string) {
    const res = await fetch(`${routes.api.rooms}/${id}`);
    if (!res.ok) throw new Error("Failed to load room");
    return roomResponseSchema.parse(await res.json()).room;
}

export async function updateRoom(id: string, input: UpdateRoom) {
    const token = getAccessToken();
    if (!token) throw new Error("Not authenticated");

    const dto = updateRoomSchema.parse(input);

    const res = await fetch(`${routes.api.rooms}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to update room");

    return roomResponseSchema.parse(await res.json()).room;
}

export async function deleteRoom(id: string) {
    const token = getAccessToken();
    if (!token) throw new Error("Not authenticated");

    const res = await fetch(`${routes.api.rooms}/${id}`, {
        method: "DELETE",
        headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    if (!res.ok) throw new Error("Failed to delete room");
}
