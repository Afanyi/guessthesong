import {
    roundWrappedSchema,
    roundsWrappedSchema,
    createRoundSchema,
    type CreateRound,
} from "@guessthesong/dto";
import { routes } from "@/utils/routes";

export async function createRound(input: CreateRound) {
    const dto = createRoundSchema.parse(input);

    const res = await fetch(routes.api.rounds, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to create round");
    return roundWrappedSchema.parse(await res.json()).round;
}

export async function fetchRoundById(roundId: string) {
    const res = await fetch(`${routes.api.rounds}/${roundId}`);
    if (!res.ok) throw new Error("Failed to load round");
    return roundWrappedSchema.parse(await res.json()).round;
}

export async function fetchRoundsOfRoom(roomId: string) {
    const res = await fetch(`${routes.api.rounds}/${roomId}/room`);
    if (!res.ok) throw new Error("Failed to load rounds");
    return roundsWrappedSchema.parse(await res.json()).rounds;
}
