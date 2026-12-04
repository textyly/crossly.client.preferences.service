export const settingNames = [
    'PORT',
    'DATABASE_URL',
    'DATABASE_CONNECT_TIMEOUT_MS',
    'DATABASE_QUERY_TIMEOUT_MS',
    'AUTH_URL',
    'AUTH_TIMEOUT_MS',
] as const;

export type Config = {
    port: number;
    databaseUrl: string;
    databaseConnectTimeoutMs: number;
    databaseQueryTimeoutMs: number;
    authUrl: string;
    authTimeoutMs: number;
};

function wholeNumber(env: Record<string, string | undefined>, name: string, min: number, max: number): number {
    const value = Number(env[name]);
    if (!Number.isInteger(value) || value < min || value > max) {
        throw new Error(`${name} must be a whole number from ${min} to ${max}, got "${env[name]}"`);
    }
    return value;
}

export function loadConfig(env: Record<string, string | undefined>): Config {
    const missing = settingNames.filter((name) => !env[name]);
    if (missing.length > 0) {
        throw new Error(`Missing environment variables: ${missing.join(', ')}. They are listed in .env.example`);
    }

    return {
        port: wholeNumber(env, 'PORT', 1, 65535),
        databaseUrl: env.DATABASE_URL as string,
        databaseConnectTimeoutMs: wholeNumber(env, 'DATABASE_CONNECT_TIMEOUT_MS', 1, 600000),
        databaseQueryTimeoutMs: wholeNumber(env, 'DATABASE_QUERY_TIMEOUT_MS', 1, 600000),
        authUrl: env.AUTH_URL as string,
        authTimeoutMs: wholeNumber(env, 'AUTH_TIMEOUT_MS', 1, 600000),
    };
}
