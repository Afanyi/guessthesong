import { z } from "zod";
import "dotenv/config";

const envSchema = z.object({
    PORT: z.coerce.number().default(3000),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    NODE_ENV: z.string().default("development"),
    JWT_SECRET: z.string().min(1).default("dev-secret"),
    GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY is required"),
});

export const ENV = envSchema.parse(process.env);
export type EnvType = typeof ENV;
