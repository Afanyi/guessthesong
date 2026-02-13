import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { databaseSchema } from "./schema";

export function createDb(databaseUrl: string) {
    return drizzle({
        connection: databaseUrl,
        schema: databaseSchema,
        casing: "snake_case",
    });
}

export type Database = NodePgDatabase<typeof databaseSchema>;
