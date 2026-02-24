import express, {type Application, type Request, type Response} from "express";
import morgan from 'morgan';
import rateLimit, {type RateLimitRequestHandler} from "express-rate-limit";

import {middlewareComposer} from '../services/middlewareService.ts'
import {config} from "../config/config.ts";
import {logger} from "../utils/logger.ts";
import globalError from "../services/errorService.ts";
import RoutesComposer from "../../routes/routesComposer.ts";
import {RouteHandler} from "../../routes/routeHandler.ts";

class HealthCheckService {
    getHealthStatus(): any {
        return {
            status: 'OK',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            environment: config.NODE_ENV,
            version: config.NPM_PACKAGE_VERSION,
            memory: process.memoryUsage(),
            pid: process.pid,
        }
    }

    registerHealthCheckRoute(app: Application): void {
        app.get("/healthcheck", (_req: Request, res: Response) => {
            return res.status(200).json(this.getHealthStatus());
        });
    }

}

class AppInfo {
    getAppInfo(): any {
        return {
            name: 'Motorya API',
            version: '1.0.0',
            description: 'REST API for Motorya App',
            environment: config.NODE_ENV,
            endpoints: {
                auth: '/api/v1/userAuth',
                users: '/api/v1/user',
                admins: '/api/v1/admin',
                health: '/health',
            },
        }
    }

    registerAppInfoRoute(app: Application): void {
        app.get('/api/v1/info', (_req: Request, res: Response) => {
            return res.status(200).json(this.getAppInfo());
        });
    }
}

class RateLimiterService {
    createRateLimiter(): RateLimitRequestHandler {
        return rateLimit({
            windowMs: 15 * 60 * 1000,
            max: 1000,
            standardHeaders: true,
            legacyHeaders: false,
            handler: (req, res) => {
                const retryAfterMs = req.rateLimit?.resetTime
                    ? req.rateLimit.resetTime.getTime() - Date.now()
                    : 0;

                const retryAfterMinutes = Math.ceil(retryAfterMs / (60 * 1000));

                res.status(429).json({
                    status: "error",
                    message: "Too many requests from this IP, please try again later",
                    retryAfter: `${retryAfterMinutes} minutes`,
                });
            },
        });
    }

    registerRateLimiterRoute(app: Application): void {
        app.use(this.createRateLimiter());
    }
}

class MorganLoggingService {
    createMorganLogger(): any {
        if (config.NODE_ENV === 'development') {
            return morgan('dev');
        } else {
            return morgan('combined', {
                stream: {write: (message) => logger.info(message.trim())},
            });
        }
    }

    registerMorganLogger(app: Application): void {
        app.use(this.createMorganLogger());
    }
}

class ExpressAppSingleton {
    private static instance: ExpressAppSingleton | null = null;
    public app: Application;
    private healthCheck: HealthCheckService;
    private appInfo: AppInfo;
    private rateLimiter: RateLimiterService;
    private morganLogger: MorganLoggingService;


    private constructor() {
        this.app = express();
        this.healthCheck = new HealthCheckService();
        this.appInfo = new AppInfo();
        this.rateLimiter = new RateLimiterService();
        this.morganLogger = new MorganLoggingService();

        this.setupMiddleware();
        this.setupRoutes();
        this.setupErrorHandling();
    }

    private setupMiddleware() {
        if (config.NODE_ENV === 'production') {
            this.app.set('trust proxy', 1);
        }

        middlewareComposer.composeAllMiddlewares(this.app);
        this.rateLimiter.registerRateLimiterRoute(this.app);
        this.morganLogger.registerMorganLogger(this.app);

        logger.info('express middleware initialized');
    }

    private setupRoutes() {
        new RoutesComposer(this.app);

        this.app.get('/api/v1', (_req: Request, res: Response) => {
            return res.send('<h1>Welcome To Motorya API</h1>');
        });

        this.healthCheck.registerHealthCheckRoute(this.app);
        this.appInfo.registerAppInfoRoute(this.app);

        this.app.use(RouteHandler.notFoundRoute)

        logger.info('routes initialized');
    }

    private setupErrorHandling() {
        this.app.use(globalError);
        logger.info("Global error handler initialized");
    }

    public static getInstance(): Application {
        if (!ExpressAppSingleton.instance) {
            ExpressAppSingleton.instance = new ExpressAppSingleton();
        }

        return ExpressAppSingleton.instance.app;
    }
}

export default ExpressAppSingleton.getInstance();