class ApiError extends Error {
    public status: "failure" | "error";
    public statusCode: number;

    constructor(message: string, statusCode:number) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith("4") ? "failure" : "error";

        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace(this, this.constructor);

    }
}

export default ApiError;