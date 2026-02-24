import BaseRepository from "../../../shared/repositories/baseRepository.ts";
import {AdminModel} from "../model/adminModel.ts";

class AdminRepository extends BaseRepository {
    constructor() {
        super(AdminModel);
    }

    async blockAdmin(id: string) {
        return await this.updateById(id, {isBlocked: true});
    }

    async unblockAdmin(id: string) {
        return await this.updateById(id, {isBlocked: false});
    }

    async updatePasswordHash(id: string, hashedPassword: string) {
        return await this.updateById(id, {
            password: hashedPassword,
            passwordChangedAt: new Date(),
        });
    }
}

export default new AdminRepository();