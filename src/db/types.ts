export interface AppliedMigration {
    name: string;
}

export type DbConfig = {
    url: string;
    connectTimeoutMs: number;
    queryTimeoutMs: number;
};

export interface IDatabase {
    start(): Promise<void>;
    stop(): Promise<void>;
}
