import type {AdminInterface} from "../model/adminModel.ts";
import AdminDTOTransformer from './adminDTOTransformer.ts'

export class AdminDTO {
    public static adminDTO(admin: AdminInterface) {
        return AdminDTOTransformer.transformAdmin(admin);
    }

    public static allAdminDTO(admins: AdminInterface[]) {
        return AdminDTOTransformer.transformAdmins(admins);
    }
}