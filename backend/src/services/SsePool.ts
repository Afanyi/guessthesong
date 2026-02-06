import { randomUUID } from "crypto";
import type { Response } from "express";

export type SseClient = {
    url: string;
    push: (data: unknown) => void;
    finish: () => void;
};

export class SsePool {
    private clients: Map<string, { response: Response; finished: boolean }> = new Map();
    private baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    public spawn(): SseClient {
        const id = randomUUID();
        const url = `${this.baseUrl}/api/sse/${id}`;

        return {
            url,
            push: (data: unknown) => {
                const client = this.clients.get(id);
                if (client && !client.finished) {
                    client.response.write(`data: ${JSON.stringify(data)}\n\n`);
                }
            },
            finish: () => {
                const client = this.clients.get(id);
                if (client && !client.finished) {
                    client.finished = true;
                    client.response.end();
                    this.clients.delete(id);
                }
            },
        };
    }

    public register(id: string, response: Response): void {
        this.clients.set(id, { response, finished: false });
    }

    public unregister(id: string): void {
        const client = this.clients.get(id);
        if (client && !client.finished) {
            client.finished = true;
            client.response.end();
        }
        this.clients.delete(id);
    }
}
