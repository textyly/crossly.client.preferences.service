import { Application } from './application.js';
import { logConfig } from './config/logConfig.js';
import { loadConfig } from './config/loadConfig.js';
import { createApp as createServer } from './createApp.js';
import { PostgresDatabase } from './db/postgresDatabase.js';
import { AuthClientResolver } from './auth/authClientResolver.js';
import { PostgresPreferencesRepository } from './repository/postgresPreferencesRepository.js';

console.log(`bootstrapping the service...`);

const config = loadConfig(process.env);
logConfig(config);

const database = new PostgresDatabase(config.db);
const repository = new PostgresPreferencesRepository(database.pool);
const resolver = new AuthClientResolver(config.auth);
const server = createServer(repository, resolver);

console.log(`bootstrapping the service... done`);

const application = new Application(database, server, config.server);
await application.start();
