import {
    guessWrappedSchema,
    guessesWrappedSchema,
    createGuessSchema,
    type CreateGuess,
} from "@guessthesong/dto";

// POST /guesses
export async function createGuess(input: CreateGuess) {
    const dto = createGuessSchema.parse(input);

    const res = await fetch("/api/guesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to create guess");
    return guessWrappedSchema.parse(await res.json()).guess;
}

// GET /rounds/:roundId/guesses
export async function fetchGuessesByRound(roundId: string) {
    const res = await fetch(`/api/rounds/${roundId}/guesses`);
    if (!res.ok) throw new Error("Failed to load guesses");
    return guessesWrappedSchema.parse(await res.json()).guesses;
}
