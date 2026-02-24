import express, {type Application, type RequestHandler} from "express";
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';

import {config} from '../config/config.ts';

class SecurityMiddlewareFactory {
    public createHelmetMiddleware(): RequestHandler {
        return helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    scriptSrc: ["'self'", "'unsafe-inline'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    imgSrc: ["'self'", "data:", "https:"],
                    connectSrc: ["'self'", "https:"],
                },
            },
        });
    }

    public createCorsMiddleware(): RequestHandler {
        return cors({
            origin: config.NODE_ENV === "development"
                ? ["http://localhost:3000", "http://localhost:5173"]
                : ["https://your-production-domain.com"],
            credentials: true,
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
            allowedHeaders: ["Content-Type", "Authorization"],
        });
    }
}

class CompressionMiddlewareFactory {
    createCompressionMiddleware(): RequestHandler {
        return compression({
            level: 6,
            threshold: 1024,
        });
    }
}

class ParsingMiddlewareFactory {
    createJsonParsingMiddleware(): RequestHandler {
        return express.json({limit: '10mb'});
    }

    createUrlencodedParsingMiddleware(): RequestHandler {
        return express.urlencoded({limit: '10mb', extended: true});
    }
}

class MiddlewareComposer {
    private _parsingFactory: ParsingMiddlewareFactory;
    private _compressionFactory: CompressionMiddlewareFactory;
    private _securityFactory: SecurityMiddlewareFactory;

    public constructor(
         securityFactory: SecurityMiddlewareFactory,
         compressionFactory: CompressionMiddlewareFactory,
         parsingFactory: ParsingMiddlewareFactory,
    ) {
        this._securityFactory = securityFactory;
        this._compressionFactory = compressionFactory;
        this._parsingFactory = parsingFactory;
    }

    public composeAllMiddlewares(app: Application) {
        const allMiddlewares: RequestHandler[] = [
            this._securityFactory.createHelmetMiddleware(),
            this._securityFactory.createCorsMiddleware(),
            this._compressionFactory.createCompressionMiddleware(),
            this._parsingFactory.createJsonParsingMiddleware(),
            this._parsingFactory.createUrlencodedParsingMiddleware(),
        ];

        allMiddlewares.forEach(middleware => {
            app.use(middleware);
        });
    }
}

const securityFactory = new SecurityMiddlewareFactory();
const compressionFactory = new CompressionMiddlewareFactory();
const parsingFactory = new ParsingMiddlewareFactory();

export const middlewareComposer = new MiddlewareComposer(securityFactory, compressionFactory, parsingFactory);