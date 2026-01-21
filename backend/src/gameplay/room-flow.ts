import { DbRoom, DbSongs, RoomSpec, ServerToClientMessage } from "@guessthesong/dto";
import { generateHints } from "./hints";

/* eslint-disable @typescript-eslint/no-explicit-any */

export type GameFinishedPayload = {
    roomId: string;
    results: { username: string; points: number }[];
};

export type CreateRoundResult =
    | { ok: true; round: unknown; song: DbSongs }
    | { ok: false; reason: "NO_UNUSED_SONGS_LEFT" };

export class RoomFlow {
    private room: DbRoom;

    private createRoundWithRandomSong: (args: {
        roomId: string;
        roundNumber: number;
    }) => Promise<CreateRoundResult>;

    private resetRoundsForRoom: undefined | ((roomId: string) => Promise<void>);

    private musicBaseUrl: string;

    private state:
        | {
              lobby: {
                  players: {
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
                      name: string;
                      send: undefined | ((_: ServerToClientMessage) => Promise<void>);
                      currentReaction?: { emoji: string; timeout: NodeJS.Timeout };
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
                      guessPhaseAbortController?: AbortController;
                      hintTimeouts: NodeJS.Timeout[];
                  };
                  leaderboardOpen: boolean;
                  gameAborted: boolean;
              };
          };

    private onGameFinished?: (payload: GameFinishedPayload) => Promise<void>;

    constructor(
        room: DbRoom,
        deps: {
            createRoundWithRandomSong: (args: {
                roomId: string;
                roundNumber: number;
            }) => Promise<CreateRoundResult>;
            resetRoundsForRoom?: (roomId: string) => Promise<void>;
            musicBaseUrl?: string;
            onGameFinished?: (payload: GameFinishedPayload) => Promise<void>;
        }
    ) {
        this.room = room;
        this.createRoundWithRandomSong = deps.createRoundWithRandomSong;
        this.resetRoundsForRoom = deps.resetRoundsForRoom;
        this.onGameFinished = deps.onGameFinished;
        // IMPORTANT: this must be HTTP base, never DATABASE_URL
        // FIXME: make this usable for local and Docker development (backend container instead of localhost in Docker)
        this.musicBaseUrl = deps.musicBaseUrl ?? "http://localhost:3000";

        this.state = { lobby: { players: [], chat: [] } };
    }

    public setRoom(room: DbRoom) {
        this.room = room;
    }

    private getRoundSeconds(): number {
        return this.room.roundDurationSeconds ?? 60;
    }

    private toClientRoomOptions(room: DbRoom): RoomSpec {
        return {
            name: room.name,
            numberOfRounds: room.roundCount,
            roundTime: room.roundDurationSeconds ?? 60,
            playlistName: room.category,
            password: room.password,
        } as any;
    }

    private async sleep(seconds: number, signal?: AbortSignal) {
        await new Promise((resolve) => {
            setTimeout(resolve, seconds * 1000);
            signal?.addEventListener("abort", resolve);
        });
    }

    private broadcastState() {
        const players =
            "lobby" in this.state ? this.state.lobby.players : this.state.gameplay.players;

        players.forEach((p) =>
            p.send?.({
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

        // You store url = song.externalId, e.g. "9" or "19"
        const trackId =
            this.state.gameplay.songSelection[this.state.gameplay.currentRound.index].url;

        // build a real HTTP URL
        const fullMusicUrl = `${this.musicBaseUrl}/songs/${trackId}`;

        this.state.gameplay.players.forEach((p) =>
            p.send?.({
                type: "startTimerAndMusic",
                musicUrl: fullMusicUrl,
            })
        );
    }

    private stopMusicAndTimer() {
        if (!("gameplay" in this.state)) return;

        this.state.gameplay.players.forEach((p) =>
            p.send?.({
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

    public ensurePlayerInLobby(playerName: string, avatarStyle: string, avatarSeed: string) {
        const players =
            "lobby" in this.state ? this.state.lobby.players : this.state.gameplay.players;

        const exists = players.some((p) => p.name === playerName);
        if (exists) return;

        if ("lobby" in this.state) {
            this.state.lobby.players.push({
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
        playerName: string,
        send: (_: ServerToClientMessage) => Promise<void>
    ) {
        const players =
            "lobby" in this.state ? this.state.lobby.players : this.state.gameplay.players;

        const player = players.find((p) => p.name === playerName);
        if (!player) return;

        player.send = send;
        this.broadcastState();

        // Late joiner: ensure they also start hearing the current track
        if ("gameplay" in this.state) {
            const trackId =
                this.state.gameplay.songSelection[this.state.gameplay.currentRound.index].url;
            const fullMusicUrl = `${this.musicBaseUrl}/songs/${trackId}`;
            await send({ type: "startTimerAndMusic", musicUrl: fullMusicUrl } as any);
        }
    }

    public async detachPlayerWebsocket(playerName: string) {
        const players =
            "lobby" in this.state ? this.state.lobby.players : this.state.gameplay.players;

        const player = players.find((p) => p.name === playerName);
        if (!player) return;

        player.send = undefined;
        this.broadcastState();
    }

    public async processChatMessage(author: string, text: string) {
        if ("lobby" in this.state) {
            this.state.lobby.chat.push({ author, text });
            this.broadcastState();
            return;
        }

        if ("gameplay" in this.state) {
            const player = this.state.gameplay.players.find((x) => x.name === author);
            if (!player) return;

            if (this.isCorrectGuess(text) && !player.done) {
                player.points += this.state.gameplay.players.filter((p) => !p.done).length;
                player.done = true;

                // Skip the rest of the round if everyone is done
                if (this.state.gameplay.players.every((p) => p.done)) {
                    this.state.gameplay.currentRound.guessPhaseAbortController?.abort();
                }
            } else {
                this.state.gameplay.chat.push({ author, text });
            }

            this.broadcastState();
            return;
        }

        this.state satisfies never;
    }

    public async processReactionClicked(playerName: string, emoji: string) {
        if (!("gameplay" in this.state)) return;

        const player = this.state.gameplay.players.find((x) => x.name === playerName);
        if (!player) return;

        if (player.currentReaction) clearTimeout(player.currentReaction.timeout);

        player.currentReaction = {
            emoji,
            timeout: setTimeout(() => {
                player.currentReaction = undefined;
                this.broadcastState();
            }, 3000),
        };

        this.broadcastState();
    }

    public async processStartClicked() {
        if (!("lobby" in this.state)) return;

        // NOTE: Allow restarting the same room: clear previously created rounds so songs are not "used" forever.
        await this.resetRoundsForRoom?.(this.room.id);

        const songSelection: { title: string; url: string }[] = [];

        for (let roundNumber = 1; roundNumber <= this.room.roundCount; roundNumber++) {
            const result = await this.createRoundWithRandomSong({
                roomId: this.room.id,
                roundNumber,
            });

            if (!result.ok) {
                this.state.lobby.chat.push({
                    author: "system",
                    text: "Cannot start: no unused songs left for this room/category.",
                });
                this.broadcastState();
                return;
            }

            songSelection.push({ title: result.song.title, url: result.song.externalId });
        }

        this.state = {
            gameplay: {
                players: this.state.lobby.players.map((p) => ({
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
                    hintTimeouts: [],
                },
                leaderboardOpen: false,
                gameAborted: false,
            },
        };

        const gameplay = this.state.gameplay;
        const roundSeconds = this.getRoundSeconds();

        for (let roundI = 0; roundI < this.room.roundCount && !gameplay.gameAborted; roundI++) {
            gameplay.players.forEach((p) => (p.done = false));
            gameplay.currentRound.hintTimeouts.forEach(clearTimeout);

            console.log(`Starting round with title "${songSelection[roundI].title}"`);
            const hints = generateHints(songSelection[roundI].title, 5, 0.5);

            gameplay.currentRound = {
                index: roundI,
                currentTitleHint: hints[0],
                hintTimeouts: [],
            };

            const hintIntervalMs = (roundSeconds * 1000) / hints.length;

            for (let i = 1; i < hints.length; i++) {
                const timeout = setTimeout(() => {
                    gameplay.currentRound.currentTitleHint = hints[i];
                    this.broadcastState();
                }, i * hintIntervalMs);

                gameplay.currentRound.hintTimeouts.push(timeout);
            }

            this.broadcastState();
            this.startMusicAndTimer();

            gameplay.currentRound.guessPhaseAbortController = new AbortController();
            await this.sleep(roundSeconds, gameplay.currentRound.guessPhaseAbortController.signal);

            gameplay.leaderboardOpen = true;
            this.broadcastState();

            await this.sleep(3);

            gameplay.leaderboardOpen = false;
            this.broadcastState();
        }

        this.stopMusicAndTimer();

        // Final cleanup and persist results
        try {
            await this.onGameFinished?.({
                roomId: this.room.id,
                results: gameplay.players.map((p) => ({ username: p.name, points: p.points })),
            });
        } catch (err) {
            console.error("Persist game result failed", err);
        }

        this.state = {
            lobby: {
                players: gameplay.players.map((p) => ({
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

    public async processStopClicked() {
        if (!("gameplay" in this.state)) return;
        this.state.gameplay.gameAborted = true;
        this.state.gameplay.currentRound.guessPhaseAbortController?.abort();
    }
    public async processSkipClicked() {
        if (!("gameplay" in this.state)) {
            return;
        }
        this.state.gameplay.currentRound.guessPhaseAbortController?.abort();
    }
    public async processConfigureRoom(playerName: string) {}
}
