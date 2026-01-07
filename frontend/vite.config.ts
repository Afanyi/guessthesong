import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss()],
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
                // FIXME: make it usable for Local and Docker development
                // target: "http://gts-backend:3000",
                target: "http://localhost:3000",
                changeOrigin: true,
                ws: true,
            },
        },
    },
});
