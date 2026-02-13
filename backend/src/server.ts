import * as http from "http";

import { App } from "./app";
import { EnvService } from "./services/EnvService";

export class Server {
    constructor(
        private readonly _app: App,
        private readonly envService: EnvService
    ) {}

    start = () => {
        const server = this._app.listen(this.envService.config.PORT, () => {
            console.info(`Listening to port ${this.envService.config.PORT.toString()}`);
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
