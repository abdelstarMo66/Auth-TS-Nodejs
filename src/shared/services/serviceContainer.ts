class ServiceContainer {
    private static instance: ServiceContainer | null = null;
    private services: Map<string, any>;

    private constructor() {
        this.services = new Map();
    }

    public static getInstance(): ServiceContainer {
        if (!ServiceContainer.instance) {
            ServiceContainer.instance = new ServiceContainer();
        }

        return ServiceContainer.instance;
    }

    public register<T = unknown>(key: string, service: T): void {
        this.services.set(key, service);
    }

    public get<T = unknown>(key: string): T | undefined {
        return this.services.get(key) as T | undefined;
    }
}

export const serviceContainer = ServiceContainer.getInstance();

export default serviceContainer;
