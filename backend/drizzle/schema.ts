import { pgTable, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const roomStatus = pgEnum("room_status", ['open', 'closed', 'running', 'preparing'])



