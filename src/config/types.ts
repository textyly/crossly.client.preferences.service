export type Config = {
    port: number;
    databaseUrl: string;
    databaseConnectTimeoutMs: number;
    databaseQueryTimeoutMs: number;
    authUrl: string;
    authTimeoutMs: number;
};

export type Environment = Record<string, string | undefined>;

export type Range = {
    min: number;
    max: number;
};
