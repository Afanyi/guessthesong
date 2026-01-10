import { initializeDependencyInjection, DI } from "./dependency-injection";

async function main() {
    await initializeDependencyInjection();
    await DI.server.start();
}

main().catch((err) => {
    console.error("Startup failed", err);
    process.exit(1);
});
