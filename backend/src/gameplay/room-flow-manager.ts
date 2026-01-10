import type { CreateRoundResult } from "../services/round.services";
import type { DbRoom, ServerToClientMessage } from "@guessthesong/dto";
import { ParticipantRepository } from "../database/repository/room_players.repository";
import { RoomFlow, type GameFinishedPayload } from "./room-flow";
import { RoomRepository } from "../database/repository/room.repository";
import { RoundsService } from "../services/round.services";
import { UserRepository } from "../database/repository/user.repository";

export class RoomFlowManager {
    private flows = new Map<string, RoomFlow>();

    constructor(
        private readonly roomRepository: RoomRepository,
        private readonly participantRepository: ParticipantRepository,
        private readonly userRepository: UserRepository,
        private readonly roundsService: RoundsService,
        private readonly deps?: { musicBaseUrl?: string }
    ) {}

    async getOrCreate(roomId: string): Promise<RoomFlow> {
        const cached = this.flows.get(roomId);
        if (cached) return cached;

        const room = await this.roomRepository.getRoomById(roomId);
        if (!room) throw new Error("ROOM_NOT_FOUND");

        const flow = new RoomFlow(room as unknown as DbRoom, {
            createRoundWithRandomSong: (args): Promise<CreateRoundResult> =>
                this.roundsService.createRoundWithRandomSong(args),
            resetRoundsForRoom: (roomId: string) => this.roundsService.resetRoundsForRoom(roomId),
            musicBaseUrl: this.deps?.musicBaseUrl,
            onGameFinished: (payload) => this.persistGameResult(payload),
        });

        const participants = await this.participantRepository.getParticipantsByRoom(roomId);

        for (const p of participants) {
            const user = await this.userRepository.getUserById(p.userId);
            if (!user) continue;
            flow.ensurePlayerInLobby(user.username, user.avatarStyle, user.avatarSeed);
        }

        this.flows.set(roomId, flow);
        return flow;
    }

    async attachUserSocket(args: {
        roomId: string;
        userId: string;
        send: (_: ServerToClientMessage) => Promise<void>;
    }): Promise<void> {
        const { roomId, userId, send } = args;

        const flow = await this.getOrCreate(roomId);

        const participant = await this.participantRepository.getParticipant(roomId, userId);
        if (!participant) throw new Error("NOT_IN_ROOM");

        const user = await this.userRepository.getUserById(userId);
        if (!user) throw new Error("USER_NOT_FOUND");

        flow.ensurePlayerInLobby(user.username, user.avatarStyle, user.avatarSeed);
        await flow.setPlayerWebsocket(user.username, send);
    }

    async detachUserSocket(args: { roomId: string; userId: string }): Promise<void> {
        const { roomId, userId } = args;

        const flow = this.flows.get(roomId);
        if (!flow) return;

        const user = await this.userRepository.getUserById(userId);
        if (!user) return;

        await flow.detachPlayerWebsocket(user.username);
    }

    delete(roomId: string) {
        this.flows.delete(roomId);
    }

    private async persistGameResult(payload: GameFinishedPayload) {
        const { roomId, results } = payload;
        if (!results.length) return;

        const maxPoints = Math.max(...results.map((r) => r.points));

        // determine winners (by points) - if maxPoints is 0, no winners
        const winners = new Set(
            maxPoints > 0
                ? results.filter((r) => r.points === maxPoints).map((r) => r.username)
                : []
        );

        for (const r of results) {
            const userId = await this.userRepository.getUserIdByUsername(r.username);
            if (!userId) continue;

            // store latest room score (optional but consistent)
            await this.participantRepository.updateParticipant(roomId, userId, { score: r.points });

            // update leaderboard stats
            await this.userRepository.applyGameResult(userId, {
                scoreDelta: r.points,
                won: winners.has(r.username),
            });
        }
    }
}
