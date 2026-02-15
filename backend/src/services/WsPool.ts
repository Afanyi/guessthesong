import { randomUUID } from "crypto";
import type WebSocket from "ws";
import { type ZodType } from "zod";

export type WsClient<Out> = {
    id: string;
    url: string;
    send: (data: Out) => void;
    finish: () => void;
};

export class WsPool {
    private sessions: Map<
        string,
        { callback: (_: unknown) => void; schema: ZodType; ws?: WebSocket }
    > = new Map();
    private baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl.replace(/^https?:/, (match) =>
            match === "https:" ? "wss:" : "ws:"
        );
    }

    public spawn<Out, In>(
        outSchema: ZodType<Out>,
        inSchema: ZodType<In>,
        callback: (_: In) => void
    ): WsClient<Out> {
        const id = randomUUID();
        const url = `${this.baseUrl}/api/ws/${id}`;

        this.sessions.set(id, {
            callback: callback as (_: unknown) => void,
            schema: inSchema,
        });

        return {
            id,
            url,
            send: (data: Out) => {
                const session = this.sessions.get(id);
                session?.ws?.send(JSON.stringify(data));
            },
            finish: () => {
                const session = this.sessions.get(id);
                session?.ws?.close();
                this.sessions.delete(id);
            },
        };
    }

    public incoming(id: string, ws: WebSocket): void {
        const session = this.sessions.get(id);
        if (!session) {
            ws.close();
            return;
        }

        session.ws = ws;
        ws.on("message", (data) => {
            let parsed: unknown;
            try {
                // eslint-disable-next-line @typescript-eslint/no-base-to-string -- doing this "properly" is a rabbit hole
                parsed = JSON.parse(data.toString());
            } catch (error) {
                console.error("Failed to parse WebSocket message:", error);
                return;
            }

            const validation = session.schema.safeParse(parsed);
            if (!validation.success) {
                console.error("WebSocket message validation failed:", validation.error);
                return;
            }

            session.callback(validation.data);
        });
        ws.on("close", () => {
            session.ws = undefined;
        });
    }
}
