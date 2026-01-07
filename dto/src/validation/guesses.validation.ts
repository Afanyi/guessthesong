import { z } from "zod";

export const selectGuessSchema = z.object({
    id: z.string(),
    roundId: z.string(),
    userId: z.string(),

    guessText: z.string().min(1).max(512),
    normalizedGuessText: z.string().max(512).nullable().optional(),

    isCorrect: z.boolean().default(false),

    guessedAt: z.coerce.date(),

    timeMs: z.number().int().min(0).nullable().optional(),

    points: z.number().int().default(0),
});

export const createGuessSchema = z.object({
    roundId: z.string(),
    userId: z.string(),

    guessText: z.string().min(1).max(512),
    normalizedGuessText: z.string().max(512).optional(),

    // these are usually computed server-side
    isCorrect: z.boolean().optional(),
    timeMs: z.number().int().min(0).optional(),
    points: z.number().int().optional(),
});

export const updateGuessSchema = z.object({
    guessText: z.string().min(1).max(512).optional(),
    normalizedGuessText: z.string().max(512).nullable().optional(),

    isCorrect: z.boolean().optional(),
    timeMs: z.number().int().min(0).nullable().optional(),
    points: z.number().int().optional(),
});

export const guessWrappedSchema = z.object({
    guess: selectGuessSchema,
});

export const guessesWrappedSchema = z.object({
    guesses: z.array(selectGuessSchema),
});

export type DbGuess = z.infer<typeof selectGuessSchema>;
export type CreateGuess = z.infer<typeof createGuessSchema>;
export type UpdateGuess = z.infer<typeof updateGuessSchema>;
