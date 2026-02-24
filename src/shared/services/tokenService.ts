import type {IncomingHttpHeaders} from 'http';
import jwt, {type JwtPayload} from "jsonwebtoken";

import {config} from "../config/config.ts";
import {logger} from "../utils/logger.ts";

class TokenService {
    public extractToken(headers: IncomingHttpHeaders): string | null {
        if (headers.authorization && headers.authorization.startsWith("Bearer ")) {
            return headers.authorization.slice(7);
        }
        return null;
    }

    public decodeToken(token: string): JwtPayload | string | null {
        try {
            return jwt.verify(token, config.JWT_SECRET_KEY);
        } catch (error: any) {
            logger.warn(`Token verification failed: ${error.message}`);
            return null;
        }
    }

    public generateToken(payload: object): string {
        return jwt.sign(payload, config.JWT_SECRET_KEY, {expiresIn: config.JWT_EXPIRE_TIME});
    }
}

export default new TokenService();