import type { Database } from "../index";
import { eq, and, notInArray, sql } from "drizzle-orm";
import { round } from "../schema/round.schema";
import { song } from "../schema/songs.schema";
import { CreateSongs } from "@guessthesong/dto";

export class SongsRepository {
    constructor(private readonly database: Database) {}

    async getSongById(id: string) {
        return this.database.query.song.findFirst({
            where: (songs, { eq }) => eq(songs.id, id),
        });
    }

    async createSongs(data: CreateSongs) {
        const [created] = await this.database
            .insert(song)
            .values({
                externalId: data.externalId,
                source: data.source,
                title: data.title,
                artist: data.artist,
                album: data.album,
                playlistId: data.playlistId,
            })
            .returning({
                id: song.id,
                externalId: song.externalId,
                source: song.source,
                title: song.title,
                artist: song.artist,
                album: song.album,
            });

        return created;
    }

    async getRandomUnusedSongForRoom(roomId: string, playlistId: string) {
        const used = await this.database
            .select({ songId: round.songId })
            .from(round)
            .where(eq(round.roomId, roomId));

        const usedIds: string[] = used
            .map((r) => r.songId)
            .filter((id): id is string => id !== null);

        const whereClause =
            usedIds.length > 0
                ? and(eq(song.playlistId, playlistId), notInArray(song.id, usedIds))
                : eq(song.playlistId, playlistId);

        const [picked] = await this.database
            .select()
            .from(song)
            .where(whereClause)
            .orderBy(sql`random()`)
            .limit(1);

        return picked ?? null;
    }
}
