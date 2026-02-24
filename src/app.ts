import type { Server } from "node:http";
import type { Application } from "express";

import { logger } from "./shared/utils/logger.ts";
import { config } from "./shared/config/config.ts";
import DatabaseSingleton from "./shared/singletons/databaseSingleton.ts";
import ExpressAppSingleton from "./shared/singletons/expressAppSingleton.ts";
import CloudinarySingleton from "./shared/singletons/cloudinarySingleton.ts";

let server: Server | undefined;

async function initializeApp(): Promise<Application> {
    try {
        logger.info("Initializing...");

        await DatabaseSingleton.connect();
        CloudinarySingleton.getInstance();
        const app: Application = ExpressAppSingleton;

        logger.info("Application initialized successfully.");
        return app;
    } catch (error) {
        logger.error("Failed to initialize application", error);
        throw error;
    }
}

async function gracefulShutdown(signal: string) {
    logger.warn(`Received ${signal}. Starting graceful shutdown...`);

    const shutdownTimeout = setTimeout(() => {
        logger.error("Shutdown timeout - forcing exit");
        process.exit(1);
    }, config.SHUTDOWN_TIMEOUT);

    if (!server) {
        logger.error("Server is not running, nothing to close.");
        process.exit(1);
    }

    server.close(async (err?: Error) => {
        clearTimeout(shutdownTimeout);

        try {
            if (err) {
                logger.error("Error closing server:", err);
                process.exit(1);
            }

            await DatabaseSingleton.disconnect();

            logger.info("Graceful shutdown completed successfully");
            process.exit(0);
        } catch (error) {
            logger.error("Error during graceful shutdown:", error);
            process.exit(1);
        }
    });
}

async function startServer() {
    try {
        const app: Application = await initializeApp();

        server = app.listen(config.PORT, () => {
            logger.info(`Server started on port ${config.PORT} in ${config.NODE_ENV} mode`);
        });

        process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
        process.on("SIGINT", () => gracefulShutdown("SIGINT"));
    } catch (error) {
        logger.error("Failed to start server: ", error);
        process.exit(1);
    }
}

process.on("unhandledRejection", (reason: unknown) => {
    logger.error("Unhandled Rejection", {
        reason: reason instanceof Error ? reason.message : reason,
        stack: reason instanceof Error ? reason.stack : undefined,
    });
    process.exit(1);
});

process.on("uncaughtException", (error: Error) => {
    logger.error("Uncaught Exception", {
        error: error.message,
        stack: error.stack,
    });
    process.exit(1);
});

startServer().catch((error) => {
    logger.error("Fatal error starting server: ", error);
    process.exit(1);
});