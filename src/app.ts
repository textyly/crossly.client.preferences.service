import { createApp } from './createApp.js';
import { logConfig } from './config/logConfig.js';
import { loadConfig } from './config/loadConfig.js';
import { handleShutdown } from './handleShutdown.js';
import { AuthSessionVerifier } from './auth/sessions.js';
import { PostgresDatabase } from './db/postgresDatabase.js';
import { PostgresPreferencesRepository } from './repository/postgresPreferencesRepository.js';

console.log(`starting the service...`);

const config = loadConfig(process.env);
logConfig(config);

const database = new PostgresDatabase(config.db);
await database.start();

const repository = new PostgresPreferencesRepository(database.pool);
const verifier = new AuthSessionVerifier(config.auth);

const app = createApp(repository, verifier);
const server = app.listen(config.port, () => {
    console.log(`listening on port ${config.port}`);
});

handleShutdown(server, database);
