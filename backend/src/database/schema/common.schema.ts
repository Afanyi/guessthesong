import { timestamp, uuid } from "drizzle-orm/pg-core";

export const commonSchema = {
    id: uuid().primaryKey().defaultRandom(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
};
