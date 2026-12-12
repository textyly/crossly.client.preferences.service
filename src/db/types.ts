export interface AppliedMigration {
    name: string;
}

export type DbConfig = {
    url: string;
    connectTimeoutMs: number;
    queryTimeoutMs: number;
};

export interface IDatabase {
    connect(): Promise<void>;
    runMigrations(): Promise<void>;
    disconnect(): Promise<void>;
}
