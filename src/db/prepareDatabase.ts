import { join } from 'node:path';
import pg from 'pg';
import type { Config } from '../config.js';
import { runMigrations } from './migrate.js';

export async function prepareDatabase(config: Config): Promise<pg.Pool> {
    const pool = new pg.Pool({
        connectionString: config.databaseUrl,
        connectionTimeoutMillis: config.databaseConnectTimeoutMs,
        query_timeout: config.databaseQueryTimeoutMs,
    });

    pool.on('error', (error) => {
        console.error(`lost a database connection: ${error.message}`);
    });

    for (const name of await runMigrations(pool, join(process.cwd(), 'migrations'))) {
        console.log(`applied migration ${name}`);
    }

    return pool;
}
