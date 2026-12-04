export const settingNames = ['PORT', 'DATABASE_URL', 'AUTH_URL'] as const;

export type Config = {
    port: number;
    databaseUrl: string;
    authUrl: string;
};

export function loadConfig(env: Record<string, string | undefined>): Config {
    const missing = settingNames.filter((name) => !env[name]);
    if (missing.length > 0) {
        throw new Error(`Missing environment variables: ${missing.join(', ')}. They are listed in .env.example`);
    }

    const port = Number(env.PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error(`PORT must be a whole number from 1 to 65535, got "${env.PORT}"`);
    }

    return { port, databaseUrl: env.DATABASE_URL as string, authUrl: env.AUTH_URL as string };
}
