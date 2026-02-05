import * as http from "http";

import { App } from "./app";
import { ENV } from "./config/env.config";

export class Server {
    constructor(private readonly _app: App) {}

    start = () => {
        const server = this._app.listen(ENV.PORT, () => {
            console.info(`Listening to port ${ENV.PORT.toString()}`);
        });

        this._handleUnexpectedErrors(server);
        this._handleSigterm(server);
    };

    private _handleExit = (server: http.Server) => {
        server.close(() => {
            console.info("Server closed");
            process.exit(1);
        });
    };

    private _handleUnexpectedErrors = (server: http.Server) => {
        /**
         * @param error - an unexpected error to handle
         */
        const handler = (error: unknown) => {
            console.error(error);
            this._handleExit(server);
        };

        process.on("uncaughtException", handler);
        process.on("unhandledRejection", handler);
    };

    private _handleSigterm = (server: http.Server) => {
        process.on("SIGTERM", () => {
            console.info("SIGTERM received");
            server.close();
        });
    };
}
