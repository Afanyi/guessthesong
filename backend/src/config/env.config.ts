import { z } from "zod";
import "dotenv/config";

const envSchema = z.object({
    PORT: z.coerce.number().default(3000),
    DATABASE_URL: z.string().min(1),
    NODE_ENV: z.string().default("development"),
    JWT_SECRET: z.string().min(1).default("dev-secret"),
    GEMINI_API_KEY: z.string().min(1),
    BACKEND_BASE_URL: z.string().min(1),
    CORS_ORIGIN: z.string().min(1),
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
    console.error("❌ Invalid environment variables:");
    const fieldErrors = z.treeifyError(result.error).properties ?? {};
    Object.entries(fieldErrors).forEach(([field, { errors }]) => {
        console.error(`- ${field}: ${errors.join(", ")}`);
    });
    process.exit(1);
}
export const ENV = result.data;
