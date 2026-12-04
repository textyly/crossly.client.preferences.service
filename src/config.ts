export type Config = {
    port: number;
    databaseUrl: string;
    authUrl: string;
};

const developmentDatabaseUrl = 'postgres://preferences:preferences@127.0.0.1:5432/preferences';

const developmentAuthUrl = 'http://localhost:5001';

const requiredInProduction = ['AUTH_URL', 'DATABASE_URL'];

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
        databaseUrl: env.DATABASE_URL ?? developmentDatabaseUrl,
        authUrl: env.AUTH_URL ?? developmentAuthUrl,
    };
}
