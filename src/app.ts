import { join } from 'node:path';
import pg from 'pg';
import { AuthSessionVerifier } from './auth/sessions.js';
import { loadConfig } from './config.js';
import { createApp } from './createApp.js';
import { runMigrations } from './db/migrate.js';
import { PostgresPreferencesRepository } from './repository/postgresPreferencesRepository.js';

const { port, databaseUrl, authUrl } = loadConfig(process.env);

const pool = new pg.Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 5000, query_timeout: 5000 });
for (const name of await runMigrations(pool, join(process.cwd(), 'migrations'))) {
    console.log(`applied migration ${name}`);
}

const app = createApp(new PostgresPreferencesRepository(pool), new AuthSessionVerifier(authUrl));

app.listen(port, () => {
    console.log(`crossly.client.preferences.service listening on port ${port}`);
});

export default app;
