export type Config = {
    port: number;
    mongoUri: string;
    mongoDb: string;
    jwtSecret: string;
};

const developmentJwtSecret = 'dev-only-insecure-secret-change-me';

// 127.0.0.1, not "localhost": on Windows Node resolves localhost to IPv6 ::1
// first, but a default mongod listens on IPv4 only.
const developmentMongoUri = 'mongodb://127.0.0.1:27017';

const defaultMongoDb = 'CrosslyDb';

const requiredInProduction = ['AUTH_JWT_SECRET', 'MONGO_URI'];

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
    if (env.NODE_ENV === 'production') {
        const missing = requiredInProduction.filter((name) => !env[name]);
        if (missing.length > 0) {
            throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
        }
    }

    const port = Number(env.PORT ?? 5002);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error(`PORT must be a whole number from 1 to 65535, got "${env.PORT}"`);
    }

    return {
        port,
        mongoUri: env.MONGO_URI ?? developmentMongoUri,
        mongoDb: env.MONGO_DB ?? defaultMongoDb,
        jwtSecret: env.AUTH_JWT_SECRET ?? developmentJwtSecret,
    };
}
