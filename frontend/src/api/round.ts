import {
    roundWrappedSchema,
    roundsWrappedSchema,
    createRoundSchema,
    type CreateRound,
} from "@guessthesong/dto";

export async function createRound(input: CreateRound) {
    const dto = createRoundSchema.parse(input);

    const res = await fetch("/api/rounds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to create round");
    return roundWrappedSchema.parse(await res.json()).round;
}

export async function fetchRoundById(roundId: string) {
    const res = await fetch(`/api/rounds/${roundId}`);
    if (!res.ok) throw new Error("Failed to load round");
    return roundWrappedSchema.parse(await res.json()).round;
}

export async function fetchRoundsOfRoom(roomId: string) {
    const res = await fetch(`/api/rounds/${roomId}/room`);
    if (!res.ok) throw new Error("Failed to load rounds");
    return roundsWrappedSchema.parse(await res.json()).rounds;
}
