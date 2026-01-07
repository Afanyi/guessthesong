import {
    songWrappedSchema,
    createSongsSchema,
    songsCategory,
    type CreateSongs,
    type SongCategory,
} from "@guessthesong/dto";

export async function createSong(input: CreateSongs) {
    const dto = createSongsSchema.parse(input);

    const res = await fetch("/api/songs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to create song");
    return songWrappedSchema.parse(await res.json()).song;
}

// GET /songs/:id
export async function fetchSongById(songId: string) {
    const res = await fetch(`/api/songs/${songId}`);
    if (!res.ok) throw new Error("Failed to load song");
    return songWrappedSchema.parse(await res.json()).song;
}

export async function fetchRandomUnusedSongForRoom(roomId: string, category: SongCategory) {
    const cat = songsCategory.parse(category);

    const res = await fetch(
        `/api/rooms/${roomId}/songs/random?category=${encodeURIComponent(cat)}`
    );

    if (!res.ok) throw new Error("Failed to load random song");
    return songWrappedSchema.parse(await res.json()).song;
}
