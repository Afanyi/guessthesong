import { z } from "zod";
import "dotenv/config";

export type EnvType = {
    PORT: number;
    DATABASE_URL: string;
    NODE_ENV: string;
};

export const env: EnvType = {
    PORT: Number(process.env.PORT ?? 3000),
    DATABASE_URL: process.env.DATABASE_URL ?? "",
    NODE_ENV: process.env.NODE_ENV ?? "dev",
};

export const ENV = z
    .object({
        DATABASE_URL: z.string(),
        PORT: z.coerce.number().default(3000),
    })
    .parse(process.env);
