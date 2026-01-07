// frontend/src/api/joinRoom.ts

const API_BASE = "/api";

export async function joinRoomApi(
    roomId: string,
    input: { userId: string; password?: string }
): Promise<string> {
    const res = await fetch(`${API_BASE}/rooms/${roomId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to join room");
    }

    const json = (await res.json()) as { wsToken: string };
    if (!json?.wsToken) throw new Error("Missing wsToken in join response");

    return json.wsToken;
}
