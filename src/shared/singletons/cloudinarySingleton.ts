import {v2 as cloudinary, type ConfigOptions} from 'cloudinary';

import {config} from '../config/config.ts';
import {logger} from '../utils/logger.ts';

class CloudinarySingleton {
    private static instance: CloudinarySingleton | null = null;
    public cloudinary = cloudinary;

    private constructor() {
        this.configure();
    }

    configure(): void {
        try {
            this.cloudinary.config({
                cloud_name: config.CLOUD_NAME,
                api_key: config.API_KEY,
                api_secret: config.API_SECRET_KEY,
                secure: true,
            } as ConfigOptions);

            logger.info('Cloudinary configured successfully');
        } catch (error) {
            logger.error('Failed to configure cloudinary', error);
            throw error;
        }
    }

    static getInstance(): CloudinarySingleton {
        if (!CloudinarySingleton.instance) {
            CloudinarySingleton.instance = new CloudinarySingleton();
        }

        return CloudinarySingleton.instance;
    }
}

export default CloudinarySingleton;

