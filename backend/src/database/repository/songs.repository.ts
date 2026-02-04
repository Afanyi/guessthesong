import type { Database } from "../index";
import { eq, and, notInArray, sql } from "drizzle-orm";
import { round } from "../schema/round.schema";
import { songs } from "../schema/songs.schema";
import { CreateSongs } from "@guessthesong/dto";

export class SongsRepository {
    constructor(private readonly database: Database) {}

    async getSongById(id: string) {
        return this.database.query.songs.findFirst({
            where: (songs, { eq }) => eq(songs.id, id),
        });
    }

    async createSongs(data: CreateSongs) {
        const [created] = await this.database
            .insert(songs)
            .values({
                externalId: data.externalId,
                source: data.source,
                title: data.title,
                artist: data.artist,
                album: data.album,
                playlistId: data.playlistId,
            })
            .returning({
                id: songs.id,
                externalId: songs.externalId,
                source: songs.source,
                title: songs.title,
                artist: songs.artist,
                album: songs.album,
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
                ? and(eq(songs.playlistId, playlistId), notInArray(songs.id, usedIds))
                : eq(songs.playlistId, playlistId);

        const [picked] = await this.database
            .select()
            .from(songs)
            .where(whereClause)
            .orderBy(sql`random()`)
            .limit(1);

        return picked ?? null;
    }
}
