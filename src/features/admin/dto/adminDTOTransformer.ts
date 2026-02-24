import type {AdminInterface} from "../model/adminModel.ts";

class AdminDTOTransformer {
    public transformAdmin(admin: AdminInterface): object | null {
        if (!admin) return null;

        return {
            id: admin.id,
            name: admin.name,
            username: admin.userName,
            phone: admin.phone,
            gender: admin.gender,
            profileImage: admin.profileImage?.url ?? null,
            adminRole: admin.adminRole,
            isBlocked: admin.isBlocked,
        }
    }

    public transformAdmins(admins: AdminInterface[]): (object | null)[] {
        return admins.map(admin => this.transformAdmin(admin));
    }
}

export default new AdminDTOTransformer();