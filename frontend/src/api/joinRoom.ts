export function getAccessToken(): string | null {
    const raw = localStorage.getItem("accessToken");
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return raw;
    }
}
