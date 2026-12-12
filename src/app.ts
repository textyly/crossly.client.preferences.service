import { createApp } from './createApp.js';
import { logConfig } from './config/logConfig.js';
import { loadConfig } from './config/loadConfig.js';
import { handleShutdown } from './handleShutdown.js';
import { AuthSessionVerifier } from './auth/sessions.js';
import { prepareDatabase } from './db/prepareDatabase.js';
import { PostgresPreferencesRepository } from './repository/postgresPreferencesRepository.js';

console.log(`starting the service...`);

const config = loadConfig(process.env);
logConfig(config);

const dbPool = await prepareDatabase(config);
const repository = new PostgresPreferencesRepository(dbPool);
const verifier = new AuthSessionVerifier(config.authUrl, config.authTimeoutMs);

const app = createApp(repository, verifier);
const server = app.listen(config.port, () => {
    console.log(`listening on port ${config.port}`);
});

handleShutdown(server, dbPool);
