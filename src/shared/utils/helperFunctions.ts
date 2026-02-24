import crypto from 'crypto';

export class HelperFunctions {
    static generateActivationCode(): string {
        return Math.floor(1000 + Math.random() * 9000).toString();
    };

    static hashActivationCode(activateCode: string): string {
        return crypto.createHash('sha256').update(activateCode).digest('hex');
    };

    static compareActivationCode(rawCode: string, hashedCode: string): boolean {
        const hash = crypto.createHash("sha256").update(rawCode).digest("hex");
        return hash === hashedCode;
    }
}