import {compare, hash} from "bcryptjs";
import {
    Schema,
    model,
    type HydratedDocument,
} from "mongoose";

import {ADMIN_ROLES} from "../../../shared/utils/enums.ts";

export interface AdminInterface {
    id?: string;
    name: string;
    userName: string;
    password: string;
    phone: string;
    gender: "male" | "female";
    profileImage?: {
        publicId?: string;
        url?: string;
    };
    adminRole: ADMIN_ROLES;
    browserTokenVersion: number;
    notificationToken: string;
    isBlocked: boolean;
}

export interface AdminMethods {
    comparePasswordWithHashedPassword(password: string): Promise<boolean>;
}

export type AdminDocument = HydratedDocument<AdminInterface, AdminMethods>;

const adminSchema = new Schema(
    {
        name: { type: String, required: true },
        userName: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        phone: { type: String, unique: true },
        gender: { type: String, enum: ["male", "female"] },
        profileImage: { publicId: String, url: String },
        adminRole: { type: String, enum: [ADMIN_ROLES.MANAGER, ADMIN_ROLES.WORKER] },
        browserTokenVersion: { type: Number, default: 0 },
        notificationToken: String,
        isBlocked: { type: Boolean, default: false },
    },
    {
        methods: {
            async comparePasswordWithHashedPassword(password: string): Promise<boolean> {
                if (!this.password) return false;
                return await compare(password, this.password);
            },
        },
        timestamps: true,
    }
);

adminSchema.pre("save", async function (this: AdminDocument) {
    if (this.isModified("password")) {
        this.password = await hash(this.password, 8);
        this.browserTokenVersion += 1;
    }
});

adminSchema.virtual("id").get(function () {
    return this._id.toHexString();
});

adminSchema.set("toJSON", { virtuals: true });
adminSchema.set("toObject", { virtuals: true });

export const AdminModel = model("admin", adminSchema);