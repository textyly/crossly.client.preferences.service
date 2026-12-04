import { AuthSessionVerifier } from './auth/sessions.js';
import { loadConfig } from './config.js';
import { createApp } from './createApp.js';
import { prepareDatabase } from './db/prepareDatabase.js';
import { handleShutdown } from './handleShutdown.js';
import { PostgresPreferencesRepository } from './repository/postgresPreferencesRepository.js';

const config = loadConfig(process.env);

const pool = await prepareDatabase(config);

const app = createApp(
    new PostgresPreferencesRepository(pool),
    new AuthSessionVerifier(config.authUrl, config.authTimeoutMs),
);

const server = app.listen(config.port, () => {
    console.log(`listening on port ${config.port}`);
});

handleShutdown(server, pool);
