import pg from 'pg';
import { join } from 'node:path';
import { runMigrations } from './migrate.js';
import { migrationsFolder } from './consts.js';
import type { Config } from '../config/types.js';

export async function prepareDatabase(config: Config): Promise<pg.Pool> {
    console.log(`applying migrations to database...`);

    const options = {
        connectionString: config.databaseUrl,
        connectionTimeoutMillis: config.databaseConnectTimeoutMs,
        query_timeout: config.databaseQueryTimeoutMs,
    };
    const pool = new pg.Pool(options);

    pool.on('error', (error) => {
        console.error(`lost a database connection: ${error.message}`);
    });

    const root = process.cwd();
    const directory = join(root, migrationsFolder);
    const applied = await runMigrations(pool, directory);
    for (const name of applied) {
        console.log(`applied migration ${name}`);
    }

    console.log(`all migrations have been applied to database`);

    return pool;
}
