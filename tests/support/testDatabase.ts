import { randomUUID } from 'node:crypto';
import pg from 'pg';

export interface TestDatabase {
    url: string;
    drop(): Promise<void>;
}

function serverUrl(): string {
    const url = process.env.TEST_DATABASE_URL;
    if (!url) {
        throw new Error(
            'TEST_DATABASE_URL is not set. Point it at a Postgres server whose user may create databases, '
            + 'for example postgres://postgres:test@localhost:5433/postgres',
        );
    }
    return url;
}

async function onServer(sql: string): Promise<void> {
    const client = new pg.Client({ connectionString: serverUrl() });
    await client.connect();
    try {
        await client.query(sql);
    } finally {
        await client.end();
    }
}

export async function createTestDatabase(): Promise<TestDatabase> {
    const name = `test_${randomUUID().replace(/-/g, '')}`;
    await onServer(`CREATE DATABASE ${name}`);
    const url = new URL(serverUrl());
    url.pathname = `/${name}`;
    return {
        url: url.toString(),
        drop: () => onServer(`DROP DATABASE ${name} WITH (FORCE)`),
    };
}

export function createPool(url: string): pg.Pool {
    return new pg.Pool({ connectionString: url, connectionTimeoutMillis: 5000, query_timeout: 10000 });
}
