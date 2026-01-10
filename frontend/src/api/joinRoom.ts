const API_BASE = "/api";

/**
 * Retrieves the access token from local storage.
 * @returns The access token string or null if not found.
 */
export function getAccessToken(): string | null {
    const raw = localStorage.getItem("accessToken");
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return raw;
    }
}

/**
 * Joins a room by sending a POST request to the backend API.
 * @param roomId - The ID of the room to join.
 * @param input - An object containing the userId and optional password.
 * @returns A promise that resolves to the WebSocket token string.
 * @throws An error if the request fails or the response is invalid.
 */
export async function joinRoomApi(
    roomId: string,
    input: { userId: string; password?: string }
): Promise<string> {
    // Get access token for Authorization header
    const token = getAccessToken();

    const res = await fetch(`${API_BASE}/rooms/${roomId}/join`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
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
