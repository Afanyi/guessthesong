export * from "./common.schema";
export * from "./rooms.schema";
export * from "./user.schema";
export * from "./songs.schema";
export * from "./user_achievement.schema";
export * from "./achievement.schema";

import { room, roomRelations } from "./rooms.schema";
import { user } from "./user.schema";
import { playlist, playlistRelations, song, songsRelations } from "./songs.schema";
import { userAchievement } from "./user_achievement.schema";
import { achievement } from "./achievement.schema";

export const databaseSchema = {
    room,
    user,
    playlist,
    achievement,
    song,
    playlistRelations,
    songsRelations,
    userAchievement,
    roomRelations,
};
