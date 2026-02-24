declare namespace Express {
    export interface Request {
        loggedUser?: any;
        allowedErrors?: boolean;
        allowedSuccess?: boolean;
        rateLimit?: {
            limit: number;
            current: number;
            remaining: number;
            resetTime?: Date;
        };
    }
}
