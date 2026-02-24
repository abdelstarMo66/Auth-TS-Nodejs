import type {Request, Response, NextFunction} from 'express';

import {asyncHandler} from './asyncHandler.ts';
import ApiError from '../utils/apiError.ts';
import {ACCOUNT_ROLES, TOKEN_TYPES} from '../utils/enums.ts';
import TokenService from '../services/tokenService.ts';
import {AuthenticationService} from '../services/authenticationService.ts';
import type {TokenPayloadProps} from "../entities/tokenPayloadEntity.ts";
import {UserModel} from "../../features/user/model/userModel.ts";
import {AdminModel} from "../../features/admin/model/adminModel.ts";

export class VerifyToken {
    public static verifyBrowserToken() {
        return asyncHandler(async function (req: Request, _res: Response, next: NextFunction) {
            const token = TokenService.extractToken(req.headers);

            if (!token) {
                return next(new ApiError('Please login first to access this route', 401));
            }

            const decoded = TokenService.decodeToken(token) as TokenPayloadProps;
            if (!decoded) {
                return next(new ApiError('Invalid or expired token', 401));
            }

            if (decoded.tokenType !== TOKEN_TYPES.BROWSER) {
                return next(new ApiError('Invalid token type', 400));
            }

            let authenticationService: AuthenticationService<any>;
            if (decoded.role === ACCOUNT_ROLES.ADMIN) {
                authenticationService = new AuthenticationService(AdminModel);

                const admin = await authenticationService.validateAuthenticate(decoded.loggedId);
                authenticationService.validateTokenVersion(decoded, admin.browserTokenVersion);
                req.loggedUser = admin;
            } else if (decoded.role === ACCOUNT_ROLES.USER) {
                authenticationService = new AuthenticationService(UserModel);

                const user = await authenticationService.validateAuthenticate(decoded.loggedId);
                authenticationService.validateTokenVersion(decoded, user);
                authenticationService.validatePasswordChange(user, decoded);

                req.loggedUser = user;
            } else {
                return next(new ApiError('Invalid token role', 401));
            }

            next();
        })
    }

    public static verifyEmailVerificationToken() {
        return asyncHandler(async function (req: Request, _res: Response, next: NextFunction) {
            const token = TokenService.extractToken(req.headers);

            if (!token) {
                return next(new ApiError('Please provide a token to access this route', 401));
            }

            const decoded = TokenService.decodeToken(token) as TokenPayloadProps;
            if (!decoded) {
                return next(new ApiError('Invalid or expired token', 401));
            }

            if (decoded.tokenType !== TOKEN_TYPES.EMAIL_VERIFICATION) {
                return next(new ApiError('Invalid token type. Email verification token required', 400));
            }

            const authenticationService:AuthenticationService<any> = new AuthenticationService(UserModel);

            const user = await authenticationService.validateAuthenticate(decoded.loggedId);
            authenticationService.validateTokenVersion(decoded, user);

            req.loggedUser = user;

            next();
        })
    };
}