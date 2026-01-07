import type { DbSongs } from "@guessthesong/dto";

export type CreateRoundResult =
    | { ok: true; round: unknown; song: DbSongs }
    | { ok: false; reason: "NO_UNUSED_SONGS_LEFT" };

export class RoundsService {
    constructor(
        private roomsRepo: { getRoomById(id: string): Promise<any> },
        private songsRepo: {
            getRandomUnusedSongForRoom(roomId: string, category: string): Promise<any>;
        },
        private roundsRepo: {
            createRound(input: any): Promise<any>;
            deleteRoundsByRoomId(roomId: string): Promise<void>;
        }
    ) {}

    async createRoundWithRandomSong(args: {
        roomId: string;
        roundNumber: number;
    }): Promise<CreateRoundResult> {
        const room = await this.roomsRepo.getRoomById(args.roomId);
        if (!room) throw new Error("Room not found");

        const song = await this.songsRepo.getRandomUnusedSongForRoom(args.roomId, room.category);

        if (!song) {
            return { ok: false as const, reason: "NO_UNUSED_SONGS_LEFT" as const };
        }

        const round = await this.roundsRepo.createRound({
            roomId: args.roomId,
            roundNumber: args.roundNumber,
            songId: song.id,
        });

        return { ok: true as const, round, song };
    }

    async resetRoundsForRoom(roomId: string): Promise<void> {
        await this.roundsRepo.deleteRoundsByRoomId(roomId);
    }
}
