import { Database } from ".";
import { user } from "./schema/user.schema";
import { achievement } from "./schema/achievment.schema";
import { userAchievement } from "./schema/user_achievement.schema";
import { room } from "./schema/rooms.schema";
import { songs } from "./schema/songs.schema";
import { PasswordHasher } from "src/utils/password-hasher";

export async function seedUsers(db: Database, passwordHasher: PasswordHasher) {
    const existing = await db.query.user.findFirst();

    if (existing) {
        console.log("🌱 Users already seeded");
        return;
    }

    console.log("🌱 Seeding users...");

    await db.insert(user).values([
        {
            username: "Alice",
            email: "alice@test.com",
            password: await passwordHasher.hashPassword("password1"),
            gamesWon: 5,
            gamesPlayed: 10,
            totalScore: 120,
        },
        {
            username: "Bob",
            email: "bob@test.com",
            password: await passwordHasher.hashPassword("password2"),
            gamesWon: 8,
            gamesPlayed: 15,
            totalScore: 200,
        },
        {
            username: "Charlie",
            email: "charlie@test.com",
            password: await passwordHasher.hashPassword("password3"),
            gamesWon: 3,
            gamesPlayed: 6,
            totalScore: 90,
        },
    ]);

    console.log("✅ Users seeded");
}

export async function seedAchievements(db: Database) {
    const existing = await db.query.achievement.findFirst();

    if (existing) {
        console.log("🌱 Achievements already seeded");
        return;
    }

    console.log("🌱 Seeding achievements...");

    await db.insert(achievement).values([
        {
            code: "FIRST_WIN",
            name: "First Win",
            description: "Win your first game",
            icon: "🏆",
            points: 50,

            metric: "wins",
            threshold: 1,
        },
        {
            code: "VETERAN",
            name: "Veteran Player",
            description: "Play 10 games",
            icon: "🎮",
            points: 100,

            metric: "played",
            threshold: 10,
        },
        {
            code: "HIGH_SCORE",
            name: "High Scorer",
            description: "Reach 200 total score",
            icon: "🔥",
            points: 150,

            metric: "score",
            threshold: 200,
        },
    ]);

    console.log("✅ Achievements seeded");
}

export async function seedUserAchievements(db: Database) {
    console.log("🌱 Syncing user achievements based on user stats...");

    const users = await db.query.user.findMany({
        columns: { id: true, gamesWon: true, gamesPlayed: true, totalScore: true },
    });

    const achievements = await db.query.achievement.findMany({
        columns: { id: true, code: true },
    });

    const byCode = Object.fromEntries(achievements.map((a) => [a.code, a.id]));

    for (const u of users) {
        const toUnlock: string[] = [];

        if (u.gamesWon >= 1) toUnlock.push(byCode["FIRST_WIN"]);
        if (u.gamesPlayed >= 10) toUnlock.push(byCode["VETERAN"]);
        if (u.totalScore >= 200) toUnlock.push(byCode["HIGH_SCORE"]);

        // insert missing unlocks (ignore duplicates)
        const rows = toUnlock
            .filter(Boolean)
            .map((achievementId) => ({ userId: u.id, achievementId }));

        if (!rows.length) continue;

        await db.insert(userAchievement).values(rows).onConflictDoNothing();
    }

    console.log("✅ User achievements synced");
}

export async function seedRooms(db: Database) {
    const existing = await db.query.room.findFirst();

    if (existing) {
        console.log("🌱 Rooms already seeded");
        return;
    }

    console.log("🌱 Seeding rooms...");

    // Get host ids (based on your seeded users)
    const users = await db.query.user.findMany({
        columns: { id: true, username: true, email: true },
    });

    const byUsername = Object.fromEntries(users.map((u) => [u.username, u.id]));

    const aliceId = byUsername["Alice"];
    const bobId = byUsername["Bob"];
    const charlieId = byUsername["Charlie"];

    // If for some reason users aren't there, don't crash silently
    if (!aliceId || !bobId || !charlieId) {
        throw new Error(
            "Cannot seed rooms because seeded users (Alice/Bob/Charlie) were not found."
        );
    }

    await db.insert(room).values([
        {
            hostUserId: aliceId,
            name: "Alice's Pop Room",
            roomCode: 111111, // must be unique
            pin: 1234,
            roomStatus: "open",
            roundCount: 10,
            category: "Pop",
        },
        {
            hostUserId: bobId,
            name: "Bob's Rock Arena",
            roomCode: 222222,
            pin: 4321,
            roomStatus: "preparing",
            roundCount: 8,
            category: "Rock",
        },
        {
            hostUserId: charlieId,
            name: "Charlie Hip-Hop Night",
            roomCode: 333333,
            pin: 5555,
            roomStatus: "open",
            roundCount: 12,
            category: "Hip-Hop",
        },
    ]);

    console.log("✅ Rooms seeded");
}
type SongInsert = typeof songs.$inferInsert;

type Header = { name: SongInsert["category"] };
type SongItem = { title: string; url: string };
type Playlist = { songs: readonly (Header | SongItem)[] };

function isSongItem(x: Header | SongItem): x is SongItem {
    return "url" in x && "title" in x;
}

export async function seedSongs(db: Database) {
    const existing = await db.query.songs.findFirst();

    if (existing) {
        console.log("🌱 Songs already seeded");
        return;
    }

    console.log("🌱 Seeding songs...");

    const PLAYLISTS: readonly Playlist[] = [
        {
            songs: [
                { name: "Country" },
                { title: "all i want for christmas is you", url: "1.mp3" },
                { title: "baby it's cold outside", url: "2.mp3" },
                { title: "do they know it's christmas", url: "3.mp3" },
                { title: "driving home for christmas", url: "4.mp3" },
                { title: "fairytale of new york", url: "5.mp3" },
                { title: "feliz navidad", url: "6.mp3" },
                { title: "it's beginning to look a lot like christmas", url: "7.mp3" },
                { title: "it's the most wonderful time of the year", url: "8.mp3" },
                { title: "i wish it could be christmas everyday", url: "9.mp3" },
                { title: "jingle bell rock", url: "10.mp3" },
                { title: "last christmas", url: "11.mp3" },
                { title: "let it snow, let is snow, let it snow", url: "12.mp3" },
                { title: "merry christmas", url: "13.mp3" },
                { title: "merry christmas everyone", url: "14.mp3" },
                { title: "mistletoe", url: "15.mp3" },
                { title: "rockin' around the christmas tree", url: "16.mp3" },
                { title: "santa tell me", url: "17.mp3" },
                { title: "sleigh ride", url: "18.mp3" },
                { title: "snowman", url: "19.mp3" },
                { title: "step into christmas", url: "20.mp3" },
                { title: "underneath the tree", url: "21.mp3" },
            ],
        },
        {
            songs: [
                { name: "R&B" },
                { title: "7 years", url: "22.mp3" },
                { title: "set fire to the rain", url: "23.mp3" },
                { title: "someone like you", url: "24.mp3" },
                { title: "girl on fire", url: "25.mp3" },
                { title: "a thousand years", url: "26.mp3" },
                { title: "the nights", url: "27.mp3" },
                { title: "wake me up", url: "28.mp3" },
                { title: "pompeii", url: "31.mp3" },
                { title: "one kiss", url: "32.mp3" },
                { title: "believer", url: "34.mp3" },
                { title: "demons", url: "35.mp3" },
                { title: "on top of the world", url: "37.mp3" },
                { title: "whatever it takes", url: "38.mp3" },
                { title: "all of me", url: "39.mp3" },
                { title: "roar", url: "40.mp3" },
                { title: "breakaway", url: "41.mp3" },
                { title: "someone you loved", url: "42.mp3" },
                { title: "life is a highway", url: "43.mp3" },
                { title: "perfect", url: "44.mp3" },
                { title: "what about us", url: "45.mp3" },
                { title: "fight song", url: "46.mp3" },
                { title: "ride", url: "47.mp3" },
                { title: "lost boy", url: "48.mp3" },
                { title: "stitches", url: "49.mp3" },
                { title: "cheap thrills", url: "50.mp3" },
                { title: "sweet but psycho", url: "51.mp3" },
                { title: "love story", url: "52.mp3" },
                { title: "hall of fame", url: "53.mp3" },
                { title: "dance monkey", url: "54.mp3" },
                { title: "hey, soul sister", url: "55.mp3" },
                { title: "riptide", url: "56.mp3" },
                { title: "viva la vida", url: "57.mp3" },
                { title: "shut up and dance", url: "58.mp3" },
            ],
        },
    ];

    const values: SongInsert[] = PLAYLISTS.flatMap((playlist) => {
        const header = playlist.songs.find((x): x is Header => "name" in x);
        const category: SongInsert["category"] = header?.name ?? "Pop";

        return playlist.songs
            .filter(isSongItem) // ✅ narrows to items that have title+url
            .map((song) => ({
                externalId: song.url,
                source: "local",
                title: song.title,
                artist: "Unknown Artist",
                album: "Unknown Album",
                category,
            }));
    });

    await db.insert(songs).values(values).onConflictDoNothing();

    console.log(`✅ Songs seeded (${values.length})`);
}
