import { randomUUID } from "crypto";
import type WebSocket from "ws";

export type WsClient = {
    id: string;
    url: string;
    send: (data: unknown) => void;
    finish: () => void;
};

export class WsPool {
    private clients: Map<string, { ws: WebSocket }> = new Map();
    private baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl.replace(/^https?:/, (match) =>
            match === "https:" ? "wss:" : "ws:"
        );
    }

    public spawn(): WsClient {
        const id = randomUUID();
        const url = `${this.baseUrl}/api/ws/${id}`;

        return {
            id,
            url,
            send: (data: unknown) => {
                const client = this.clients.get(id);
                if (client) {
                    client.ws.send(JSON.stringify(data));
                }
            },
            finish: () => {
                const client = this.clients.get(id);
                if (client) {
                    client.ws.close();
                    this.clients.delete(id);
                }
            },
        };
    }

    public incoming(id: string, ws: WebSocket): void {
        this.clients.set(id, { ws });
        ws.on("close", () => {
            this.clients.delete(id);
        });
    }
}
