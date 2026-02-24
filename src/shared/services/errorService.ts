import {type NextFunction, type Request, type Response} from "express";
import {config} from "../config/config.ts";
import {logger} from "../utils/logger.ts";

type ErrorResponse = {
    status: "failure" | "error",
    statusCode: number,
    message: string,
    stack?: string,
}

class ErrorResponseFormatter {
    formatDevelopmentResponse(error: ErrorResponse, _req: Request) {
        return {
            status: error.status || "error",
            statusCode: error.statusCode || 500,
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
        }
    }

    formatProductionResponse(error: ErrorResponse, _req: Request) {
        return {
            status: error.status || "error",
            statusCode: error.statusCode || 500,
            message: error.message,
            timestamp: new Date().toISOString(),
        }
    }
}

class ErrorLogger {
    logDevelopmentError(error: ErrorResponse, req: Request) {
        logger.error("API Error (Development):", {
            message: error.message,
            stack: error.stack,
            url: req.originalUrl,
            method: req.method,
            ip: req.ip,
            timestamp: new Date().toISOString(),
        });
    }

    logProductionError(error: ErrorResponse, req: Request) {
        logger.error("API Error (Production):", {
            message: error.message,
            url: req.originalUrl,
            method: req.method,
            ip: req.ip,
            timestamp: new Date().toISOString(),
        });
    }
}

class ErrorHandler {
    private formatter: ErrorResponseFormatter;
    private errorLogger: ErrorLogger;

    constructor(formatter: ErrorResponseFormatter, errorLogger: ErrorLogger) {
        this.formatter = formatter;
        this.errorLogger = errorLogger;
    }

    public handle(error: ErrorResponse, req: Request, res: Response): Response {
        error.statusCode = error.statusCode || 500;
        error.status = error.status || "error";

        if (config.NODE_ENV === "development") {
            this.errorLogger.logDevelopmentError(error, req);
            const response = this.formatter.formatDevelopmentResponse(error, req);
            return res.status(error.statusCode).json(response);
        } else {
            this.errorLogger.logProductionError(error, req);
            const response = this.formatter.formatProductionResponse(error, req);
            return res.status(error.statusCode).json(response);
        }
    }
}

const formatter = new ErrorResponseFormatter();
const errorLogger = new ErrorLogger();
const errorHandler = new ErrorHandler(formatter, errorLogger);

const globalError = (error: ErrorResponse, req: Request, res: Response, _next: NextFunction): void => {
    errorHandler.handle(error, req, res);
}

export default globalError;