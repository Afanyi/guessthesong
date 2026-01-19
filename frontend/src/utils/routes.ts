export const routes = {
    home: "/",
    room: "/room",
    leaderboard: "/leaderboard",
    settings: "/settings",
    gameplay: "/gameplay",
    youtube: "/youtube",
    userAccount: "/user-account",
    login: "/auth/login",
    register: "/auth/register",

    api: {
        achievements: "/api/achievements",
        guesses: "/api/guesses",
        leaderboard: "/api/leaderboard",
        participants: "/api/participants",
        rooms: "/api/rooms",
        rounds: "/api/rounds",
        songs: "/api/songs",
        users: "/api/users",
        authMe: "/api/auth/me",

        // NOTE: login and register routes are using useApiRequest which prepends /api/
        login: "/auth/login",
        register: "/auth/register",
    },
};
