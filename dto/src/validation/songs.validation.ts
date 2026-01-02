import { z } from 'zod';
export const songsCategory= z.enum([
  'Pop',
  'Hip-Hop',
  'Rock',
  'R&B',
  'Country',
  'German',
]);

export const selectSongsSchema = z.object({
    id: z.string(),                         
    externalId: z.string(),
    source: z.string(),
    title: z.string(),
    artist: z.string(),
    album:  z.string(),
    category: songsCategory,
});


export const createSongsSchema = z.object({
    externalId: z.string(),
    source: z.string(),
    title: z.string(),
    artist: z.string(),
    album:  z.string(),
    category: songsCategory,

    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
});

export const assignSongsSchema = z.object({
    id: z.string(),
    externalId: z.string(),
    category: songsCategory,
});
export const songWrappedSchema = z.object({
  song: selectSongsSchema,
});

export const songsWrappedSchema = z.object({
  songs: z.array(selectSongsSchema),
});

export type DbSongs = z.infer<typeof selectSongsSchema>
export type CreateSongs = z.infer<typeof createSongsSchema>;
export type AssignSongs = z.infer<typeof assignSongsSchema>;
export type SongCategory = AssignSongs["category"]; 
