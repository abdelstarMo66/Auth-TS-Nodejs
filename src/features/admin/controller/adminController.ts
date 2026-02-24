import type {Request, Response, NextFunction} from 'express';

import {asyncHandler} from "../../../shared/middlewares/asyncHandler.ts";
import AdminService from "../service/adminService.ts";
import TokenService from "../../../shared/services/tokenService.ts";
import {TokenPayloadEntity} from "../../../shared/entities/tokenPayloadEntity.ts";
import {ACCOUNT_ROLES, TOKEN_TYPES} from "../../../shared/utils/enums.ts";
import {globalResponse} from "../../../shared/middlewares/globalResponse.ts";
import {logger} from "../../../shared/utils/logger.ts";
import ApiError from "../../../shared/utils/apiError.ts";
import CloudinaryMiddleware from '../../../shared/middlewares/cloudinaryUploadImage.ts';
import type {CreateEntity} from "../entity/createEntity.ts";
import {AdminDTO} from "../dto/adminDTO.ts";
import type {CloudinaryUploadResult} from "../../../shared/types/cloudinary.ts";

export class AdminController {
    login = asyncHandler(async (req: Request, res: Response) => {
        const {userName, password, notificationToken} = req.body;

        const admin = await AdminService.login({userName, password, notificationToken});

        const tokenPayload = new TokenPayloadEntity({
            loggedId: admin.id,
            role: ACCOUNT_ROLES.ADMIN,
            tokenType: TOKEN_TYPES.BROWSER,
            tokenVersion: admin.browserTokenVersion,
        });
        const token = TokenService.generateToken(tokenPayload.toJSON());

        globalResponse(res, {
            statusCode: 200,
            message: 'admin login successfully',
            data: {token}
        });
    });

    uploadProfileImage = CloudinaryMiddleware.uploadSingleImage("profileImage");

    uploadToCloudinary = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
        if (req.file) {
            try {
                const fileResult: CloudinaryUploadResult = await AdminService.uploadToCloudinary(req.file);

                req.body.profileImage = {
                    url: fileResult.secure_url,
                    publicId: fileResult.public_id,
                };
            } catch (error: any) {
                logger.error('Upload to Cloudinary error:', error);
                return next(new ApiError(error, 400));
            }
        }

        next();
    });

    create = asyncHandler(async (req: Request, res: Response) => {
        const {name, userName, password, phone, gender, profileImage, adminRole, notificationToken} = req.body;

        const newAdmin: CreateEntity = {
            name,
            userName,
            password,
            phone,
            gender,
            profileImage,
            adminRole,
            notificationToken,
        };

        await AdminService.create(newAdmin);

        globalResponse(res, {
            statusCode: 201,
            message: 'admin created successfully',
            data: null
        });
    });

    getProfile = asyncHandler(async (req: Request, res: Response) => {
        const admin = req.loggedUser;

        globalResponse(res, {
            statusCode: 200,
            message: 'Welcome to Admin',
            data: AdminDTO.adminDTO(admin),
        });
    });

    getAll = asyncHandler(async (req: Request, res: Response) => {
        const apiFeatures = await AdminService.getAll(req.query)

        const {paginationResult, mongooseQuery} = apiFeatures;
        const admins: any = await mongooseQuery;

        globalResponse(res, {
            statusCode: 200,
            message: 'all admins found',
            data: {
                pagination: paginationResult,
                admins: AdminDTO.allAdminDTO(admins),
            }
        });
    });

    update = asyncHandler(async (req: Request, res: Response) => {
        const {adminId} = req.params;
        const {name, phone, gender, adminRole} = req.body;

        await AdminService.update(String(adminId), {name, phone, gender, adminRole});

        globalResponse(res, {
            statusCode: 200,
            message: 'admin updated successfully',
            data: null
        });
    });

    delete = asyncHandler(async (req: Request, res: Response) => {
        const {adminId} = req.params;
        await AdminService.delete(String(adminId));

        globalResponse(res, {
            statusCode: 200,
            message: 'admin deleted successfully',
            data: null
        });
    });

    block = asyncHandler(async (req: Request, res: Response) => {
        const {adminId} = req.params;
        await AdminService.block(String(adminId));

        globalResponse(res, {
            statusCode: 200,
            message: 'admin blocked',
            data: null
        });
    });

    active = asyncHandler(async (req: Request, res: Response) => {
        const {adminId} = req.params;
        await AdminService.active(String(adminId));

        globalResponse(res, {
            statusCode: 200,
            message: 'admin active',
            data: null
        });
    });

    resetPassword = asyncHandler(async (req: Request, res: Response) => {
        const {newPassword} = req.body;
        const {adminId} = req.params;

        await AdminService.resetPassword(String(adminId), newPassword);

        globalResponse(res, {
            statusCode: 200,
            message: 'admin reset password successfully',
            data: null,
        });
    });
}