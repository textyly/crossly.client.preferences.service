import pg from 'pg';
import { join } from 'node:path';
import { runMigrations } from './migrate.js';
import type { Config } from '../config/types.js';

export async function prepareDatabase(config: Config): Promise<pg.Pool> {
    console.log(`applying migrations to database...`);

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

    console.log(`all migration have been applied to database`);

    return pool;
}
