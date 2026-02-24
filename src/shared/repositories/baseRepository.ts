import {logger} from '../utils/logger.ts';
import ApiError from '../utils/apiError.ts';
import type {CreateEntity} from "../../features/admin/entity/createEntity.ts";

class BaseRepository {
    private _model;

    constructor(model:any) {
        this._model = model;
    }

    async findById(id: string) {
        try {
            return await this._model.findById(id);
        } catch (error: any) {
            logger.error(`Error finding ${this._model.modelName} by ID: ${error.message}`);
            throw new ApiError(`Failed to find ${this._model.modelName}`, 500);
        }
    }

    async findByField(filed: {}) {
        try {
            return await this._model.findOne(filed);
        } catch (error: any) {
            logger.error(`Error finding ${this._model.modelName} by email: ${error.message}`);
            throw new ApiError(`Failed to find ${this._model.modelName}`, 500);
        }
    }

    async findOne(filter: {}) {
        try {
            return await this._model.findOne(filter);
        } catch (error: any) {
            logger.error(`Error finding ${this._model.modelName}: ${error.message}`);
            throw new ApiError(`Failed to find ${this._model.modelName}`, 500);
        }
    }

    async findAll(filter = {}) {
        try {
            return await this._model.find(filter);
        } catch (error: any) {
            logger.error(`Error finding all ${this._model.modelName}: ${error.message}`);
            throw new ApiError(`Failed to find ${this._model.modelName}s`, 500);
        }
    }

    async create(data: CreateEntity) {
        try {
            return await this._model.create(data);
        } catch (error: any) {
            logger.error(`Error creating ${this._model.modelName}: ${error.message}`);
            throw new ApiError(`Failed to create ${this._model.modelName}`, 500);
        }
    }

    async updateById(id: string, data: {}) {
        try {
            return await this._model.findByIdAndUpdate(id, data, {
                new: true,
                runValidators: true,
            });
        } catch (error: any) {
            logger.error(`Error updating ${this._model.modelName}: ${error.message}`);
            throw new ApiError(`Failed to update ${this._model.modelName}`, 500);
        }
    }

    async deleteById(id: string) {
        try {
            return await this._model.findByIdAndDelete(id);
        } catch (error: any) {
            logger.error(`Error deleting ${this._model.modelName}: ${error.message}`);
            throw new ApiError(`Failed to delete ${this._model.modelName}`, 500);
        }
    }

    async countDocuments(filter = {}) {
        try {
            return await this._model.countDocuments(filter);
        } catch (error: any) {
            logger.error(`Error counting ${this._model.modelName}: ${error.message}`);
            throw new ApiError(`Failed to count ${this._model.modelName}s`, 500);
        }
    }
}

export default BaseRepository;
