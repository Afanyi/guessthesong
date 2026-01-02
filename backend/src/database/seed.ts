import { Database } from ".";
import { user } from "./schema/user.schema";
import { achievement } from "./schema/achievment.schema";
import { userAchievement } from "./schema/user_achievement.schema";
import { room } from "./schema/rooms.schema"; 

export async function seedUsers(db: Database) {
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
      password: "hashed-password-1",
      gamesWon: 5,
      gamesPlayed: 10,
      totalScore: 120,
    },
    {
      username: "Bob",
      email: "bob@test.com",
      password: "hashed-password-2",
      gamesWon: 8,
      gamesPlayed: 15,
      totalScore: 200,
    },
    {
      username: "Charlie",
      email: "charlie@test.com",
      password: "hashed-password-3",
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
    await db
      .insert(userAchievement)
      .values(
        toUnlock
          .filter(Boolean)
          .map((achievementId) => ({
            userId: u.id,
            achievementId,
          })),
      )
      .onConflictDoNothing();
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
      "Cannot seed rooms because seeded users (Alice/Bob/Charlie) were not found.",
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