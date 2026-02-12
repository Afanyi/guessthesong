import { defineConfig } from "vitest/config";
import type { PluginOption } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss()] as PluginOption[],
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: "./src/test/setup.ts",
        server: {
            deps: {
                inline: [/^(?!.*node_modules).*$/],
            },
        },
        environmentOptions: {
            jsdom: {
                url: "http://localhost:5173",
            },
        },
    },
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    server: {
        host: "0.0.0.0",
        port: 5173,
        proxy: {
            "/api": {
                target: process.env.VITE_BACKEND_ORIGIN ?? "http://localhost:3000",
                changeOrigin: true,
                ws: true,
            },
            "/songs": {
                target: process.env.VITE_BACKEND_ORIGIN ?? "http://localhost:3000",
                changeOrigin: true,
            },
        },
    },
});
