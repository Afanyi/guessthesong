import { PLAYLISTS, RoomSpec, ServerToClientMessage } from "@guessthesong/dto";
import { generateHints } from "./hints";

function chooseNRandomly<T>(items: T[], n: number): T[] {
    // Source - https://stackoverflow.com/a/12646864
    // Posted by Laurens Holst, modified by community. See post 'Timeline' for change history
    // Retrieved 2025-12-18, License - CC BY-SA 4.0
    function shuffleArray(array: Array<unknown>) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    items = [...items];
    shuffleArray(items);
    return items.slice(0, n);
}

export class RoomFlow {
    private options: RoomSpec;
    private playlist: { songs: { title: string; url: string }[] };
    private state:
        | {
              lobby: {
                  players: {
                      name: string;
                      send: undefined | ((_: ServerToClientMessage) => Promise<void>);
                      avatarEmoji: string;
                  }[];
                  chat: { author: string; text: string }[];
              };
          }
        | {
              gameplay: {
                  players: {
                      name: string;
                      send: undefined | ((_: ServerToClientMessage) => Promise<void>);
                      currentReaction?: {
                          emoji: string;
                          timeout: NodeJS.Timeout;
                      };
                      done: boolean;
                      avatarEmoji: string;
                      points: number;
                  }[];
                  chat: { author: string; text: string }[];
                  songSelection: { title: string; url: string }[];
                  currentRound: {
                      index: number;
                      currentTitleHint: string;
                      hintTimeouts: NodeJS.Timeout[];
                  };
                  leaderboardOpen: boolean;
              };
          };

    constructor(options: RoomSpec) {
        this.options = options;
        this.playlist = PLAYLISTS.find((x) => x.name === options.playlistName)!;
        this.state = { lobby: { players: [], chat: [] } };
    }

    public async addTestPlayer() {
        if (!("lobby" in this.state)) return;
        this.state.lobby.players.push({ name: "dummy name", avatarEmoji: "🎵", send: undefined });
    }

    private async sleep(seconds: number) {
        await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    }

    private broadcastState() {
        const players =
            "lobby" in this.state ? this.state.lobby.players : this.state.gameplay.players;

        console.log(`Broadcasting to ${players.length} players`);
        players.forEach((p) =>
            p.send?.({
                type: "roomState",
                roomState:
                    "lobby" in this.state
                        ? {
                              state: "lobby",
                              options: this.options,
                              chat: this.state.lobby.chat,
                              players: this.state.lobby.players.map((p) => ({
                                  name: p.name,
                              })),
                          }
                        : {
                              state: "gameplay",
                              options: this.options,
                              chat: this.state.gameplay.chat,
                              players: this.state.gameplay.players.map((p) => ({
                                  name: p.name,
                                  done: p.done,
                                  reaction: p.currentReaction?.emoji,
                                  avatarEmoji: p.avatarEmoji,
                                  points: p.points,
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

        const musicUrl =
            this.state.gameplay.songSelection[this.state.gameplay.currentRound.index].url;
        const fullMusicUrl = `http://localhost:3000/music/${musicUrl}`;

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

    public async addPlayer(playerName: string, avatarEmoji: string) {
        if (!("lobby" in this.state)) return;

        this.state.lobby.players.push({
            name: playerName,
            send: undefined,
            avatarEmoji,
        });
    }

    public async setPlayerWebsocket(
        playerName: string,
        send: (_: ServerToClientMessage) => Promise<void>
    ) {
        console.log("GOt new player websocket!");
        const players =
            "lobby" in this.state ? this.state.lobby.players : this.state.gameplay.players;

        const player = players.find((p) => p.name === playerName);
        if (!player) return;

        player.send = send;
        await this.broadcastState();
    }

    public async processChatMessage(author: string, text: string) {
        if ("lobby" in this.state) {
            this.state.lobby.chat.push({ author, text });
            this.broadcastState();
        } else if ("gameplay" in this.state) {
            const player = this.state.gameplay.players.find((x) => x.name === author);
            if (!player) return;

            console.log([this.state.gameplay.songSelection, this.state.gameplay.currentRound]);
            if (this.isCorrectGuess(text) && !player.done) {
                player.points += this.state.gameplay.players.filter((p) => !p.done).length;
                player.done = true;
            } else {
                this.state.gameplay.chat.push({ author, text });
            }
            this.broadcastState();
        } else {
            this.state satisfies never;
        }
    }

    public async processReactionClicked(playerName: string, emoji: string) {
        if (!("gameplay" in this.state)) return;

        const player = this.state.gameplay.players.find((x) => x.name === playerName);
        if (!player) return;

        if (player.currentReaction) {
            clearTimeout(player.currentReaction.timeout);
        }
        player.currentReaction = {
            emoji,
            timeout: setTimeout(() => {
                player.currentReaction = undefined;
                this.broadcastState();
            }, 3000),
        };
        this.broadcastState();
    }

    public async processStartClicked(playerName: string) {
        if (!("lobby" in this.state)) return;

        // TODO: uncomment when the owner player name is properly set (create room must take user name and join the user immediately)
        // if (playerName !== this.options.ownerPlayerName) return;

        const songSelection = chooseNRandomly(this.playlist.songs, this.options.numberOfRounds);

        this.state = {
            gameplay: {
                players: this.state.lobby.players.map((p) => ({
                    name: p.name,
                    send: p.send,
                    currentReaction: undefined,
                    done: false,
                    avatarEmoji: p.avatarEmoji,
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
            },
        };
        const gameplay = this.state.gameplay;

        for (let roundI = 0; roundI < this.options.numberOfRounds; roundI++) {
            gameplay.players.forEach((p) => (p.done = false));
            const hints = generateHints(songSelection[roundI].title, 5, 0.5);
            gameplay.currentRound = {
                index: roundI,
                currentTitleHint: hints[0],
                hintTimeouts: [],
            };
            for (let i = 1; i < hints.length; i++) {
                const timeout = setTimeout(() => {
                    gameplay.currentRound.currentTitleHint = hints[i];
                    this.broadcastState();
                }, (i / hints.length) * this.options.roundTime * 1000);
                gameplay.currentRound.hintTimeouts.push(timeout);
            }

            this.broadcastState();
            this.startMusicAndTimer();

            await this.sleep(this.options.roundTime);
            gameplay.leaderboardOpen = true;
            this.broadcastState();

            await this.sleep(3);
            gameplay.leaderboardOpen = false;
            this.broadcastState();
        }

        this.stopMusicAndTimer();

        this.state = {
            lobby: {
                players: gameplay.players,
                chat: gameplay.chat,
            },
        };
        this.broadcastState();
    }
    public async processStopClicked(playerName: string) {}
    public async processSkipClicked(playerName: string) {}
    public async processConfigureRoom(playerName: string) {}
}

export const ROOMS: Record<string, RoomFlow> = {};
export const TEST_ROOM = new RoomFlow({
    name: "Test Room",
    password: undefined,
    roundTime: 30,
    numberOfRounds: 3,
    ownerPlayerName: "dummy name",
    playlistName: "Christmas",
});
TEST_ROOM.addTestPlayer();
