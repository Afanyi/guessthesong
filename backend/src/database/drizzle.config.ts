import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { EnvService } from "src/services/EnvService";

export default defineConfig({
    dialect: "postgresql",
    schema: "./src/database/schema/index.ts",
    out: "./drizzle",
    casing: "snake_case",
    dbCredentials: {
        url: new EnvService(process.env).config.DATABASE_URL,
    },
    migrations: {
        table: "migrations",
    },
});
