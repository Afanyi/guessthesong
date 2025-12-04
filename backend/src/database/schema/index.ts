export * from './common.schema';
export * from './rooms.schema';
export * from './user.schema';
export * from './room_players.schema';
export * from './round.schema';
export * from './songs.schema';
export * from './guesses.schema';

import { room } from './rooms.schema';
import {user} from './user.schema';
import { participant } from './room_players.schema';
import { round } from './round.schema';
import { songs } from './songs.schema';
import { guess } from './guesses.schema';

export const databaseSchema = {
  room,
  user,
  participant,
  round,
  songs,
  guess,
};