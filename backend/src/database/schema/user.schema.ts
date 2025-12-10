// src/database/schema/participant.schema.ts
import { relations } from 'drizzle-orm';
import { pgTable, varchar, unique, integer } from 'drizzle-orm/pg-core';

import { commonSchema } from './common.schema';

export const user = pgTable(
  'users',
  {
    ...commonSchema, 
    username: varchar('username', { length: 256 }).notNull(),
    email: varchar('email', { length: 256 }).notNull(),
    password: varchar('password', { length: 256 }).notNull(),
    gamesWon: integer('games_won').notNull().default(0),
    gamesPlayed: integer('games_played').notNull().default(0),
    totalScore: integer('total_score').notNull().default(0),
    //TODO
    // achievment
  },
  (table) => ({
    username: unique().on(table.username),
    email: unique('users_email_unique').on(table.email),
    
  })
);

export const userRelations = relations(user, ({ many }) => ({
}));
