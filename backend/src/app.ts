import express, { Application } from "express";
import { Routes } from "./routes/routes";

export class App {
    public express: Application;

    constructor(private readonly routes: Routes) {
        this.express = express();
        this.initializeMiddleware();
        this.initializeRoutes();
    }

    private initializeMiddleware() {
        this.express.use(express.json());
    }

    private initializeRoutes() {
        this.express.use("/api", this.routes.getRouter());
    }

    public listen(port: number, callback?: () => void) {
        return this.express.listen(port, callback);
    }
}
