export type ServerMessage = {
  state: "playing" | "leaderboard";
  title_hint_or_title: string;
  round: number;
  remaining_seconds: number;
  players: Array<{
    name: string;
    points: number;
    done: boolean;
    typing: boolean;
    reaction: string | undefined;
  }>;
  chat: Array<{
    author: string;
    text: string;
  }>;
};

export type ClientMessage =
  | {
      type: "chat";
      text: string;
    }
  | {
      type: "reaction";
      emoji: string;
    };
