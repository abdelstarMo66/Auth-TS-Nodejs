import {hash, compare} from "bcryptjs";
import {Schema, model, type HydratedDocument, type Model} from "mongoose";

export interface UserInterface {
    name: string;
    email: string;
    password: string;
    phone?: string;
    gender?: "male" | "female";
    profileImage?: {
        publicId?: string;
        url?: string;
    };
    addresses?: {
        label?: string;
        fullName?: string;
        phone?: string;
        country?: string;
        state?: string;
        city?: string;
        street?: string;
        building?: string;
        apartment?: string;
        postalCode?: string;
        latitude?: number;
        longitude?: number;
        isDefault?: boolean;
    }[];
    notificationToken?: string;
    verificationCode?: string;
    verificationCodeExpired?: Date;
    verificationTokenVersion?: number;
    browserTokenVersion?: number;
    isEmailVerified?: boolean;
    isBlocked?: boolean;
    passwordChangedAt?: Date;

    comparePasswordWithHashedPassword(password: string): Promise<boolean>;
}

type UserDocument = HydratedDocument<UserInterface>;

const userSchema = new Schema<UserInterface>(
    {
        name: {
            type: String,
            required: [true, "name is required"],
            trim: true,
            minlength: [2, "name is too short"],
            maxlength: [80, "name is too long"],
        },
        email: {
            type: String,
            required: [true, "email is required"],
            trim: true,
            unique: true,
            lowercase: true,
            index: true,
        },
        password: {
            type: String,
            required: true,
            validate: {
                validator: function (value: string) {
                    const doc = this as UserDocument;
                    if (!doc.isModified("password")) return true;
                    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#@$!%*?&])[A-Za-z\d#@$!%*?&]{8,}$/.test(value);
                },
                message: "password weak",
            },
        },
        phone: {type: String, trim: true, index: true},
        gender: {type: String, enum: ["male", "female"]},
        profileImage: {
            public_id: String,
            secure_url: String,
        },
        addresses: [
            {
                label: {type: String, trim: true},
                fullName: {type: String, trim: true},
                phone: {type: String, trim: true},
                country: {type: String, trim: true},
                state: {type: String, trim: true},
                city: {type: String, trim: true},
                street: {type: String, trim: true},
                building: {type: String, trim: true},
                apartment: {type: String, trim: true},
                postalCode: {type: String, trim: true},
                latitude: {type: Number, min: -90, max: 90},
                longitude: {type: Number, min: -180, max: 180},
                isDefault: {type: Boolean, default: false},
            },
        ],
        notificationToken: String,
        verificationCode: String,
        verificationCodeExpired: Date,
        verificationTokenVersion: {type: Number, default: 0},
        browserTokenVersion: {type: Number, default: 0},
        isEmailVerified: {type: Boolean, default: false},
        isBlocked: {type: Boolean, default: false, index: true},
        passwordChangedAt: Date,
    },
    {
        methods: {
            async comparePasswordWithHashedPassword(password: string): Promise<boolean> {
                if (!this.password) return false;
                return await compare(password, this.password);
            }
        },
        timestamps: true
    }
);

userSchema.pre("save", async function (this: UserDocument) {
    if (this.isModified("password")) {
        this.password = await hash(this.password, 8);
        this.passwordChangedAt = new Date();
        this.browserTokenVersion = (this.browserTokenVersion ?? 0) + 1;
    }
});

export type UserModel = Model<UserInterface>;

export const UserModel: UserModel = model<UserInterface>("User", userSchema);

