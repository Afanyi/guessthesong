import { Database } from ".";
import { user } from "./schema/user.schema";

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
