import type {LoginEntity} from "../entity/loginEntity.ts";
import AdminRepository from "../repository/adminRepository.ts";
import {logger} from "../../../shared/utils/logger.ts";
import ApiError from "../../../shared/utils/apiError.ts";
import CloudinarySingleton from "../../../shared/singletons/cloudinarySingleton.ts";
import type {AdminInterface} from "../model/adminModel.ts";
import type {CreateEntity} from "../entity/createEntity.ts";
import {ApiFeatures} from "../../../shared/utils/apiFeatures.ts";
import type {CloudinaryUploadResult} from "../../../shared/types/cloudinary.ts";

class AdminService {
    async login({userName, password, notificationToken}: LoginEntity) {
        const admin = await AdminRepository.findByField({userName});

        if (!admin) {
            logger.warn(`Admin login failed for ${userName}`);
            throw new ApiError(`this admin not found`, 404);
        }

        const matchedPassword = await admin.comparePasswordWithHashedPassword(password);
        if (!matchedPassword) {
            logger.warn(`Failed login attempt for admin: ${userName}`);
            throw new ApiError('passwords do not match', 401);
        }

        if (admin.isBlocked) {
            throw new ApiError('Your account is blocked', 403);
        }

        if (notificationToken) {
            await AdminRepository.updateById(admin.id, {notificationToken});
        }

        logger.info(`Admin logged in: ${admin.id}`);
        return admin;
    }

    async uploadToCloudinary(file: Express.Multer.File): Promise<CloudinaryUploadResult> {
        const {cloudinary} = CloudinarySingleton.getInstance();
        const fileName = `admin-${Math.round(Math.random() * 1e9)}-${Date.now()}`;

        const options: {} = {
            folder: "admin",
            public_id: fileName,
            use_filename: true,
            resource_type: "image",
            format: "jpg",
            quality: "auto",
            fetch_format: "auto",
            unique_filename: false,
            overwrite: false,
        };

        return await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(options, (error, result: any) => {
                if (error) {
                    logger.error('Cloudinary upload error:', error);
                    reject(new ApiError('Image upload failed', 500));
                } else {
                    resolve(result);
                }
            });
            stream.on('error', (error) => {
                logger.error('Stream error:', error);
                reject(new ApiError('Image upload failed', 500));
            });
            stream.end(file.buffer);
        });
    }

    async create(adminData: CreateEntity) {
        const admin = await AdminRepository.create(adminData);
        logger.info(`Admin created: ${admin._id}`);
        return admin;
    }

    async getAll(query: Record<string, any>) {
        const adminsCount = await AdminRepository.countDocuments();

        return new ApiFeatures(
            await AdminRepository.findAll(),
            query
        ).paginate(adminsCount).sort().filter();
    }

    async update(id: string, data: Partial<AdminInterface>) {
        const admin = await AdminRepository.findById(id);
        if (!admin) {
            throw new ApiError("Admin not found", 404);
        }

        const filtered: Partial<AdminInterface> = {};
        if (data.name !== undefined) filtered.name = data.name;
        if (data.phone !== undefined) filtered.phone = data.phone;
        if (data.adminRole !== undefined) filtered.adminRole = data.adminRole;
        if (data.profileImage !== undefined) filtered.profileImage = data.profileImage;

        const updatedAdmin = await AdminRepository.updateById(id, filtered);

        logger.info(`Admin updated: ${id}`);
        return updatedAdmin;
    }

    async delete(id: string) {
        const admin = await AdminRepository.findById(id);
        if (!admin) {
            throw new ApiError('Admin not found', 404);
        }

        await AdminRepository.deleteById(id);
        logger.info(`Admin deleted: ${id}`);
        return admin;
    }

    async block(id: string) {
        const admin = await AdminRepository.findById(id);
        if (!admin) {
            throw new ApiError('Admin not found', 404);
        }

        if (admin.isBlocked) {
            throw new ApiError('Admin is blocked already', 400);
        }

        const updated = await AdminRepository.blockAdmin(id);
        logger.warn(`Admin blocked: ${id}`);
        return updated;
    }

    async active(id: string) {
        const admin = await AdminRepository.findById(id);
        if (!admin) {
            throw new ApiError('Admin not found', 404);
        }

        if (!admin.isBlocked) {
            throw new ApiError('Admin is not blocked', 400);
        }

        const updated = await AdminRepository.unblockAdmin(id);
        logger.info(`Admin unblocked: ${id}`);
        return updated;
    }

    async resetPassword(id: string, newPassword: string) {
        const admin = await AdminRepository.findById(id);
        if (!admin) {
            throw new ApiError('Admin not found', 404);
        }

        await AdminRepository.updatePasswordHash(id, newPassword);
        logger.info(`Admin password reset: ${id}`);
        return admin;
    }
}

export default new AdminService();