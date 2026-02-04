export * from "./common.schema";
export * from "./rooms.schema";
export * from "./user.schema";
export * from "./room_players.schema";
export * from "./round.schema";
export * from "./songs.schema";
export * from "./guesses.schema";
export * from "./achievment.schema";
export * from "./user_achievement.schema";

import { room, roomRelations } from "./rooms.schema";
import { user } from "./user.schema";
import { participant } from "./room_players.schema";
import { round } from "./round.schema";
import { playlist, playlistRelations, song, songsRelations } from "./songs.schema";
import { guess } from "./guesses.schema";
import { achievement } from "./achievment.schema";
import { userAchievement } from "./user_achievement.schema";

export const databaseSchema = {
    room,
    user,
    participant,
    round,
    playlist,
    song,
    playlistRelations,
    songsRelations,
    guess,
    achievement,
    userAchievement,
    roomRelations,
};
