import { z } from "zod";

export type ServerMessage =
  | {
      state: "lobby";
      players: Array<string>;
      chat: Array<{
        author: string;
        text: string;
      }>;
    }
  | {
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

export const ClientMessage = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("chat"),
    text: z.string(),
  }),
  z.object({
    type: z.literal("reaction"),
    emoji: z.string(),
  }),
]);
export type ClientMessage = z.infer<typeof ClientMessage>;
