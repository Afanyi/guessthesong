import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { ENV } from "./env.config";

export default defineConfig({
    dialect: "postgresql",
    schema: "./src/database/schema/index.ts",
    out: "./drizzle",
    casing: "snake_case",
    dbCredentials: {
        url: ENV.DATABASE_URL,
    },
    migrations: {
        table: "migrations",
    },
});
