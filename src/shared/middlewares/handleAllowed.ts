import {type Request, type Response, type NextFunction} from 'express';

import {asyncHandler} from './asyncHandler.ts';
import {UserModel} from '../../features/user/model/userModel.ts';
import {AdminModel} from '../../features/admin/model/adminModel.ts';
import {ADMIN_ROLES} from '../utils/enums.ts';
import ApiError from '../utils/apiError.ts';
import {logger} from '../utils/logger.ts';

export class HandleAllowed {
    static allowUser() {
        return asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
            const userId = req.loggedUser._id;
            const user = await UserModel.findById(userId);

            if (!user) {
                req.allowedErrors = true;
            } else {
                req.allowedSuccess = true;
            }

            next();
        })
    };

    static allowWorkerAdmin() {
        return asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
            const adminId = req.loggedUser.id;
            const admin = await AdminModel.findById(adminId);

            if (admin && admin.adminRole === ADMIN_ROLES.WORKER) {
                req.allowedSuccess = true;
            } else {
                req.allowedErrors = true;
            }

            next();
        })
    };

    static allowManagerAdmin() {
        return asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
            const adminId = req.loggedUser._id;
            const admin = await AdminModel.findById(adminId);

            if (admin && admin.adminRole === ADMIN_ROLES.MANAGER) {
                req.allowedSuccess = true;
            } else {
                req.allowedErrors = true;
            }

            next();
        });
    };

    static permissionValidate() {
        return asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
            if (req.allowedSuccess) {
                next();
            } else if (req.allowedErrors) {
                logger.warn(`Permission denied for user ${req.loggedUser._id}`);
                return next(new ApiError('You are not allowed access this route', 403));
            } else {
                next();
            }
        })
    };
}


