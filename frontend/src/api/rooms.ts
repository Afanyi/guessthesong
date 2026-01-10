import {
    createRoomSchema,
    updateRoomSchema,
    roomResponseSchema,
    roomsResponseSchema,
    type CreateRoom,
    type UpdateRoom,
} from "@guessthesong/dto";
import { routes } from "@/utils/routes";

export async function getRooms() {
    const res = await fetch(routes.api.rooms);
    if (!res.ok) throw new Error("Failed to load rooms");
    return roomsResponseSchema.parse(await res.json()).rooms;
}

export async function createRoom(input: CreateRoom) {
    const dto = createRoomSchema.parse(input);

    const res = await fetch(routes.api.rooms, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    const dto = updateRoomSchema.parse(input);

    const res = await fetch(`${routes.api.rooms}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to update room");

    return roomResponseSchema.parse(await res.json()).room;
}

export async function deleteRoom(id: string) {
    const res = await fetch(`${routes.api.rooms}/${id}`, {
        method: "DELETE",
    });

    if (!res.ok && res.status !== 204) {
        throw new Error("Failed to delete room");
    }
}
