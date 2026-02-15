import { Room, RoomSpec, ServerToClientMessage } from "@guessthesong/dto";
import { eq, sql } from "drizzle-orm";
import { generateHints } from "../utils/hints";
import { Database } from "src/database";
import { user } from "src/database/schema/user.schema";
import { EnvService } from "src/services/EnvService";
import { computeGuessScore } from "../utils/scoring";

type TimerFunctions = {
    setTimeout: typeof setTimeout;
    clearTimeout: typeof clearTimeout;
    sleep: (seconds: number, signal?: AbortSignal) => Promise<void>;
};

export type { TimerFunctions };

export class RoomFlow {
    private room: Room;
    private songs: { title: string; url: string }[];

    private state:
        | {
              lobby: {
                  players: {
                      id: string;
                      name: string;
                      send: undefined | ((_: ServerToClientMessage) => Promise<void>);
                      avatarStyle: string;
                      avatarSeed: string;
                  }[];
                  chat: { author: string; text: string }[];
              };
          }
        | {
              gameplay: {
                  players: {
                      id: string;
                      name: string;
                      send: undefined | ((_: ServerToClientMessage) => Promise<void>);
                      currentReaction?: { emoji: string; timeout: NodeJS.Timeout | number };
                      done: boolean;
                      avatarStyle: string;
                      avatarSeed: string;
                      points: number;
                  }[];
                  chat: { author: string; text: string }[];
                  songSelection: { title: string; url: string }[];
                  currentRound: {
                      index: number;
                      currentTitleHint: string;
                      roundStartMs: number;
                      guessPhaseAbortController?: AbortController;
                      hintTimeouts: (NodeJS.Timeout | number)[];
                  };
                  leaderboardOpen: boolean;
                  gameAborted: boolean;
              };
          };

    private db: Database;
    private timers: TimerFunctions;

    constructor(options: {
        db: Database;
        room: Room;
        songs: { title: string; url: string }[];
        timers?: TimerFunctions;
    }) {
        this.db = options.db;
        this.room = options.room;
        this.songs = options.songs;
        this.state = { lobby: { players: [], chat: [] } };
        this.timers = options.timers || {
            setTimeout,
            clearTimeout,
            sleep: (seconds, signal) =>
                new Promise<void>((resolve) => {
                    this.timers.setTimeout(resolve, seconds * 1000);
                    signal?.addEventListener("abort", () => {
                        resolve();
                    });
                }),
        };
    }

    private toClientRoomOptions(room: Room): RoomSpec {
        return room;
    }

    private async sleep(seconds: number, signal?: AbortSignal) {
        await this.timers.sleep(seconds, signal);
    }

    private broadcastState() {
        const players =
            "lobby" in this.state ? this.state.lobby.players : this.state.gameplay.players;

        players.forEach(
            (p) =>
                void p.send?.({
                    type: "roomState",
                    roomState:
                        "lobby" in this.state
                            ? {
                                  state: "lobby",
                                  options: this.toClientRoomOptions(this.room),
                                  chat: this.state.lobby.chat,
                                  players: this.state.lobby.players.map((pl) => ({
                                      name: pl.name,
                                      avatarStyle: pl.avatarStyle,
                                      avatarSeed: pl.avatarSeed,
                                  })),
                              }
                            : {
                                  state: "gameplay",
                                  options: this.toClientRoomOptions(this.room),
                                  chat: this.state.gameplay.chat,
                                  players: this.state.gameplay.players.map((pl) => ({
                                      name: pl.name,
                                      done: pl.done,
                                      reaction: pl.currentReaction?.emoji,
                                      avatarStyle: pl.avatarStyle,
                                      avatarSeed: pl.avatarSeed,
                                      points: pl.points,
                                      typing: false,
                                  })),
                                  round: this.state.gameplay.currentRound.index + 1,
                                  titleHint: this.state.gameplay.currentRound.currentTitleHint,
                                  leaderboardOpen: this.state.gameplay.leaderboardOpen,
                              },
                })
        );
    }

    private startMusicAndTimer() {
        if (!("gameplay" in this.state)) return;

        const url = this.state.gameplay.songSelection[this.state.gameplay.currentRound.index].url;

        this.state.gameplay.players.forEach(
            (p) =>
                void p.send?.({
                    type: "startTimerAndMusic",
                    musicUrl: url,
                })
        );
    }

    private stopMusicAndTimer() {
        if (!("gameplay" in this.state)) return;

        this.state.gameplay.players.forEach(
            (p) =>
                void p.send?.({
                    type: "stopTimerAndMusic",
                })
        );
    }

    private isCorrectGuess(guess: string): boolean {
        if (!("gameplay" in this.state)) return false;

        const correctTitle =
            this.state.gameplay.songSelection[this.state.gameplay.currentRound.index].title;

        return correctTitle.trim().toLowerCase() === guess.trim().toLowerCase();
    }

    public ensurePlayerInLobby(
        playerId: string,
        playerName: string,
        avatarStyle: string,
        avatarSeed: string
    ) {
        console.log("Joining player", playerId, playerName);

        const players =
            "lobby" in this.state ? this.state.lobby.players : this.state.gameplay.players;

        const exists = players.some((p) => p.id === playerId);
        if (exists) return;

        if ("lobby" in this.state) {
            this.state.lobby.players.push({
                id: playerId,
                name: playerName,
                send: undefined,
                avatarStyle,
                avatarSeed,
            });
            this.broadcastState();
            return;
        }

        // Allow late-join while a game is running
        this.state.gameplay.players.push({
            id: playerId,
            name: playerName,
            send: undefined,
            currentReaction: undefined,
            done: false,
            avatarStyle,
            avatarSeed,
            points: 0,
        });
        this.broadcastState();
    }

    public async setPlayerWebsocket(
        playerId: string,
        send: (_: ServerToClientMessage) => Promise<void>
    ) {
        console.log("Setting websocket for player", playerId);
        const players =
            "lobby" in this.state ? this.state.lobby.players : this.state.gameplay.players;

        const player = players.find((p) => p.id === playerId);
        if (!player) return;

        player.send = send;
        this.broadcastState();

        // Late joiner: ensure they also start hearing the current track
        if ("gameplay" in this.state) {
            const url =
                this.state.gameplay.songSelection[this.state.gameplay.currentRound.index].url;
            await send({ type: "startTimerAndMusic" as const, musicUrl: url });
        }
    }

    public detachPlayerWebsocket(playerId: string) {
        const players =
            "lobby" in this.state ? this.state.lobby.players : this.state.gameplay.players;

        const player = players.find((p) => p.id === playerId);
        if (!player) return;

        player.send = undefined;
        this.broadcastState();
    }
    public processChatMessage(authorId: string, author: string, text: string) {
        if ("lobby" in this.state) {
            this.state.lobby.chat.push({ author, text });
            this.broadcastState();
            return;
        }

        if ("gameplay" in this.state) {
            const player = this.state.gameplay.players.find((x) => x.id === authorId);
            if (!player) return;

            const roundIndex = this.state.gameplay.currentRound.index;
            const correctTitle = this.state.gameplay.songSelection[roundIndex].title;

            // Word points: same fastest logic as before (remaining players not done)
            const roundPoints = this.state.gameplay.players.filter((p) => !p.done).length;

            const elapsedMs = Date.now() - this.state.gameplay.currentRound.roundStartMs;

            const { isCorrect, totalPoints } = computeGuessScore({
                correctTitle,
                guessText: text,
                elapsedMs,
                roundDurationMs: this.room.roundDurationSeconds * 1000,
            });

            if (totalPoints > 0 && !player.done) {
                player.points += totalPoints;
            }

            if (isCorrect && !player.done) {
                player.done = true;

                if (this.state.gameplay.players.every((p) => p.done)) {
                    this.state.gameplay.currentRound.guessPhaseAbortController?.abort();
                }
            } else if (!isCorrect) {
                this.state.gameplay.chat.push({ author, text });
            }

            this.broadcastState();
            return;
        }

        this.state satisfies never;
    }

    public processReactionClicked(playerId: string, emoji: string) {
        if (!("gameplay" in this.state)) return;

        const player = this.state.gameplay.players.find((x) => x.id === playerId);
        if (!player) return;

        if (player.currentReaction) {
            this.timers.clearTimeout(player.currentReaction.timeout as NodeJS.Timeout);
        }

        player.currentReaction = {
            emoji,
            timeout: this.timers.setTimeout(() => {
                player.currentReaction = undefined;
                this.broadcastState();
            }, 3000),
        };

        this.broadcastState();
    }

    public async processStartClicked() {
        function shuffle<T>(array: T[]): T[] {
            const copy = [...array];
            for (let i = copy.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
            }
            return copy;
        }

        if (!("lobby" in this.state)) return;

        let songSelection = shuffle(this.songs);
        while (songSelection.length < this.room.numberOfRounds) {
            songSelection = [...songSelection, ...shuffle(this.songs)];
        }
        songSelection = songSelection.slice(0, this.room.numberOfRounds);

        this.state = {
            gameplay: {
                players: this.state.lobby.players.map((p) => ({
                    id: p.id,
                    name: p.name,
                    send: p.send,
                    currentReaction: undefined,
                    done: false,
                    avatarStyle: p.avatarStyle,
                    avatarSeed: p.avatarSeed,
                    points: 0,
                    typing: false,
                })),
                chat: this.state.lobby.chat,
                songSelection,
                currentRound: {
                    index: 0,
                    currentTitleHint: "(this string will not be seen)",
                    roundStartMs: Date.now(),
                    hintTimeouts: [],
                },
                leaderboardOpen: false,
                gameAborted: false,
            },
        };

        const gameplay = this.state.gameplay;
        for (let roundI = 0; roundI < this.room.numberOfRounds && !gameplay.gameAborted; roundI++) {
            gameplay.players.forEach((p) => (p.done = false));
            gameplay.currentRound.hintTimeouts.forEach((timeout) => {
                this.timers.clearTimeout(timeout as NodeJS.Timeout);
            });

            console.log(`Starting round with title "${songSelection[roundI].title}"`);
            const hints = generateHints(songSelection[roundI].title, 5, 0.5);

            gameplay.currentRound = {
                index: roundI,
                currentTitleHint: hints[0],
                hintTimeouts: [],
                roundStartMs: Date.now(),
            };

            const hintIntervalMs = (this.room.roundDurationSeconds * 1000) / hints.length;

            for (let i = 1; i < hints.length; i++) {
                const timeout = this.timers.setTimeout(() => {
                    gameplay.currentRound.currentTitleHint = hints[i];
                    this.broadcastState();
                }, i * hintIntervalMs);

                gameplay.currentRound.hintTimeouts.push(timeout);
            }

            this.broadcastState();
            this.startMusicAndTimer();

            gameplay.currentRound.guessPhaseAbortController = new AbortController();
            await this.sleep(
                this.room.roundDurationSeconds,
                gameplay.currentRound.guessPhaseAbortController.signal
            );

            gameplay.leaderboardOpen = true;
            this.broadcastState();

            await this.sleep(3);

            gameplay.leaderboardOpen = false;
            this.broadcastState();
        }

        this.stopMusicAndTimer();

        // Update totalScore, gamesPlayed, gamesWon for each player
        const maxPoints = Math.max(...gameplay.players.map((p) => p.points));
        for (const player of gameplay.players) {
            const won = player.points === maxPoints;
            await this.db
                .update(user)
                .set({
                    totalScore: sql`${user.totalScore} + ${player.points}`,
                    gamesPlayed: sql`${user.gamesPlayed} + 1`,
                    ...(won && { gamesWon: sql`${user.gamesWon} + 1` }),
                })
                .where(eq(user.id, player.id));
        }

        this.state = {
            lobby: {
                players: gameplay.players.map((p) => ({
                    id: p.id,
                    name: p.name,
                    send: p.send,
                    avatarStyle: p.avatarStyle,
                    avatarSeed: p.avatarSeed,
                })),
                chat: gameplay.chat,
            },
        };

        this.broadcastState();
    }

    public processStopClicked() {
        if (!("gameplay" in this.state)) return;
        this.state.gameplay.gameAborted = true;
        this.state.gameplay.currentRound.guessPhaseAbortController?.abort();
    }
    public processSkipClicked() {
        if (!("gameplay" in this.state)) {
            return;
        }
        this.state.gameplay.currentRound.guessPhaseAbortController?.abort();
    }
}

export class RoomFlowManager {
    private roomFlows: Record<string, RoomFlow> = {};

    constructor(
        private db: Database,
        private envService: EnvService
    ) {
        void (async () => {
            for (const room of await this.db.query.room.findMany({
                with: { playlist: { with: { songs: true } } },
            })) {
                this.roomFlows[room.id] = new RoomFlow({
                    db: this.db,
                    room,
                    songs: room.playlist.songs.map((song) => ({
                        title: song.title,
                        url: `${this.envService.config.BACKEND_BASE_URL}/songs/${song.filename}`,
                    })),
                });
            }
        })();
    }

    public startRoomFlow(
        db: Database,
        room: Room & { playlist: { songs: Array<{ title: string; filename: string }> } },
        timers?: TimerFunctions
    ) {
        this.roomFlows[room.id] = new RoomFlow({
            db,
            room,
            songs: room.playlist.songs.map((song) => ({
                title: song.title,
                url: `${this.envService.config.BACKEND_BASE_URL}/songs/${song.filename}`,
            })),
            timers,
        });
        console.log("Started room flow for room:", room.id);
    }

    public getRoomFlow(roomId: string): RoomFlow {
        return this.roomFlows[roomId];
    }
}
