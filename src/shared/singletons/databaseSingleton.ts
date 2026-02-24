import mongoose, {Mongoose} from "mongoose";

import {config} from '../config/config.ts';
import {logger} from '../utils/logger.ts';

class DatabaseSingleton {
    private static instance: DatabaseSingleton | null = null;
    private static connectionPromise: Promise<Mongoose> | null = null;
    public isConnected: boolean = false;

    public async connect(): Promise<Mongoose> {
        if (DatabaseSingleton.connectionPromise) {
            return DatabaseSingleton.connectionPromise;
        }

        if (this.isConnected) {
            logger.info('Database already connected');
            return mongoose;
        }

        DatabaseSingleton.connectionPromise = (async () => {
            try {
                logger.info(`Connecting to MongoDB at ${config.MONGO_URL}`);

                const connection = await mongoose.connect(config.MONGO_URL, {
                        maxPoolSize: 10,
                        minPoolSize: 2,
                        serverSelectionTimeoutMS: 5000,
                        socketTimeoutMS: 45000,
                        family: 4,
                    }
                );

                this.isConnected = true;
                logger.info(`Database connected successfully on host ${connection.connection.host}`);
                return connection;
            } catch (error: any) {
                logger.error(`Database connection error: ${error.message}`);
                this.isConnected = false;
                DatabaseSingleton.connectionPromise = null;
                throw error;
            }
        })();

        return DatabaseSingleton.connectionPromise;
    }

    public async disconnect(): Promise<void> {
        if (this.isConnected) {
            await mongoose.disconnect();
            this.isConnected = false;
            logger.info(`Database disconnected`);
        }
    }

    static getInstance(): DatabaseSingleton {
        if (!DatabaseSingleton.instance) {
            DatabaseSingleton.instance = new DatabaseSingleton();
        }

        return DatabaseSingleton.instance;
    }
}

export default DatabaseSingleton.getInstance();