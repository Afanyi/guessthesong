import {
    participantsWrappedSchema,
    participantWrappedSchema,
    createParticipantSchema,
    updateParticipantSchema,
    type CreateParticipant,
    type UpdateParticipant,
} from "@guessthesong/dto";
import { fetchUserIdByUsername } from "./user";
import { routes } from "@/utils/routes";

export async function fetchParticipantsByRoom(roomId: string) {
    const res = await fetch(`${routes.api.rooms}/${roomId}/participants`);
    if (!res.ok) throw new Error("Failed to load participants");
    return participantsWrappedSchema.parse(await res.json()).participants;
}

export async function fetchParticipant(roomId: string, userId: string) {
    const res = await fetch(`${routes.api.rooms}/${roomId}/participants/${userId}`);
    if (!res.ok) throw new Error("Failed to load participant");
    return participantWrappedSchema.parse(await res.json()).participant;
}

export async function createParticipantByUsername(roomId: string, username: string) {
    const userId = await fetchUserIdByUsername(username);

    const dto = createParticipantSchema.parse({
        roomId,
        userId,
    });

    const res = await fetch(`${routes.api.participants}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to create participant");

    participantWrappedSchema.parse(await res.json()).participant;

    return userId;
}

export async function createParticipant(input: CreateParticipant) {
    const dto = createParticipantSchema.parse(input);

    const res = await fetch(routes.api.participants, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to create participant");
    return participantWrappedSchema.parse(await res.json()).participant;
}

export async function updateParticipant(
    roomId: string,
    userId: string,
    input: UpdateParticipant // object
) {
    const dto = updateParticipantSchema.parse(input);

    const res = await fetch(`${routes.api.rooms}/${roomId}/participants/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to update participant");
    return participantWrappedSchema.parse(await res.json()).participant;
}

export async function deleteParticipant(roomId: string, userId: string) {
    const res = await fetch(`${routes.api.rooms}/${roomId}/participants/${userId}`, {
        method: "DELETE",
    });

    if (!res.ok) throw new Error("Failed to delete participant");
}
