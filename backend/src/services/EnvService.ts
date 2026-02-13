import { z } from "zod";

export const envSchema = z.object({
    PORT: z.coerce.number().default(3000),
    DATABASE_URL: z.string().min(1),
    NODE_ENV: z.string().default("development"),
    JWT_SECRET: z.string().min(1).default("dev-secret"),
    GEMINI_API_KEY: z.string().min(1),
    BACKEND_BASE_URL: z.string().min(1),
    CORS_ORIGIN: z.string().min(1),
});

export type EnvConfig = z.infer<typeof envSchema>;

export class EnvService {
    public readonly config: EnvConfig;

    constructor(envVars: Record<string, string | undefined>) {
        const result = envSchema.safeParse(envVars);
        if (!result.success) {
            console.error("❌ Invalid environment variables:");
            const fieldErrors = z.treeifyError(result.error).properties ?? {};
            Object.entries(fieldErrors).forEach(([field, { errors }]) => {
                console.error(`- ${field}: ${errors.join(", ")}`);
            });
            process.exit(1);
        }
        this.config = result.data;
    }
}
