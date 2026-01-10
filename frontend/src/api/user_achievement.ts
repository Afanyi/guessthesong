import { achievementsWrappedSchema, userAchievementsWrappedSchema } from "@guessthesong/dto";
import { routes } from "@/utils/routes";

export async function fetchAllAchievements() {
    const res = await fetch(routes.api.achievements);
    if (!res.ok) throw new Error("Failed to load achievements");
    return achievementsWrappedSchema.parse(await res.json()).achievements;
}

export async function fetchUserUnlocked(userId: string) {
    const res = await fetch(`${routes.api.users}/${userId}/achievements`);
    if (!res.ok) throw new Error("Failed to load user achievements");
    return userAchievementsWrappedSchema.parse(await res.json()).userAchievements;
}
