import { z } from "zod";

export const selectParticipantSchema = z.object({
    roomId: z.string(),
    userId: z.string(),
    score: z.number().int().min(0).default(0),
});

export const createParticipantSchema = z.object({
    roomId: z.string(),
    userId: z.string(),
    score: z.number().int().min(0).default(0),
});

export const updateParticipantSchema = z.object({
    score: z.number().int().min(0).optional(),
});

export const participantWrappedSchema = z.object({
    participant: selectParticipantSchema,
});

export const participantsWrappedSchema = z.object({
    participants: z.array(selectParticipantSchema),
});

export type DbParticipant = z.infer<typeof selectParticipantSchema>;
export type CreateParticipant = z.infer<typeof createParticipantSchema>;
export type UpdateParticipant = z.infer<typeof updateParticipantSchema>;
