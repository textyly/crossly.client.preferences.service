import { join } from 'node:path';
import pg from 'pg';
import { AuthSessionVerifier } from './auth/sessions.js';
import { loadConfig } from './config.js';
import { createApp } from './createApp.js';
import { runMigrations } from './db/migrate.js';
import { PostgresPreferencesRepository } from './repository/postgresPreferencesRepository.js';

const config = loadConfig(process.env);

const pool = new pg.Pool({
    connectionString: config.databaseUrl,
    connectionTimeoutMillis: config.databaseConnectTimeoutMs,
    query_timeout: config.databaseQueryTimeoutMs,
});

for (const name of await runMigrations(pool, join(process.cwd(), 'migrations'))) {
    console.log(`applied migration ${name}`);
}

const app = createApp(
    new PostgresPreferencesRepository(pool),
    new AuthSessionVerifier(config.authUrl, config.authTimeoutMs),
);

app.listen(config.port, () => {
    console.log(`listening on port ${config.port}`);
});

export default app;
