import pg from 'pg';
import { join } from 'node:path';
import { runMigrations } from './migrate.js';
import { migrationsFolder } from './consts.js';
import { MigrationFiles } from './migrationFiles.js';
import type { DbConfig, IDatabase } from './types.js';

export class PostgresDatabase implements IDatabase {
    public readonly pool: pg.Pool;

    public constructor(config: DbConfig) {
        const options = {
            connectionString: config.url,
            connectionTimeoutMillis: config.connectTimeoutMs,
            query_timeout: config.queryTimeoutMs,
        };
        this.pool = new pg.Pool(options);
        this.pool.on('error', this.logLostConnection.bind(this));
    }

    public async connect(): Promise<void> {
        console.log(`connecting to database...`);

        const client = await this.pool.connect();
        client.release();
    }

    public async runMigrations(): Promise<void> {
        console.log(`applying migrations to database...`);

        const root = process.cwd();
        const folder = join(root, migrationsFolder);
        const files = new MigrationFiles(folder);
        const applied = await runMigrations(this.pool, files);
        for (const name of applied) {
            console.log(`applied migration ${name}`);
        }

        console.log(`all migrations have been applied to database`);
    }

    public async disconnect(): Promise<void> {
        console.log('closing db pool...');
        await this.pool.end();
    }

    private logLostConnection(error: Error): void {
        console.error(`lost a database connection: ${error.message}`);
    }
}
