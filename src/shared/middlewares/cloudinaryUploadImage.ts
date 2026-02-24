import multer from 'multer';

import ApiError from '../utils/apiError.ts';
import {logger} from '../utils/logger.ts';

class CloudinaryMiddleware {
    private MAX_FILE_SIZE: number = 10 * 1024 * 1024;
    private cachedMulterInstance: multer.Multer | null = null;

    private createMulterInstance(): multer.Multer {
        const multerFilter = (_req: any, file: { mimetype: string; }, cb: any): void => {
            if (file.mimetype.startsWith('image/')) {
                cb(null, true);
            } else {
                logger.warn(`Invalid file type: ${file.mimetype}`);
                cb(new ApiError('Only image files are allowed', 400), false);
            }
        };

        const multerStorage: multer.StorageEngine = multer.memoryStorage();

        return multer({
            fileFilter: multerFilter,
            storage: multerStorage,
            limits: {fileSize: this.MAX_FILE_SIZE}
        });
    };

    private getMulterInstance(): multer.Multer {
        if (!this.cachedMulterInstance) {
            this.cachedMulterInstance = this.createMulterInstance();
            logger.info('Multer instance created and cached');
        }

        return this.cachedMulterInstance;
    };

    public uploadSingleImage(bodyFieldName: string) {
        return this.getMulterInstance().single(bodyFieldName)
    }

    public uploadMultiImage(bodyFieldName: readonly multer.Field[]) {
        return this.getMulterInstance().fields(bodyFieldName);
    };
}

export default new CloudinaryMiddleware();
