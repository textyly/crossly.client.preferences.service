export const hiddenSecret = '***';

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
