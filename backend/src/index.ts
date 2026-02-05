import { run } from "./dependency-injection";

run().catch((err: unknown) => {
    console.error("Startup failed", err);
    process.exit(1);
});
