import type { QueryResult, QueryResultRow } from 'pg';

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
    query<Row extends QueryResultRow>(sql: string, values?: unknown[]): Promise<QueryResult<Row>>;
    disconnect(): Promise<void>;
}
