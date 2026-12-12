import { createApp } from './createApp.js';
import { HttpServer } from './httpServer.js';
import { Application } from './application.js';
import { logConfig } from './config/logConfig.js';
import { loadConfig } from './config/loadConfig.js';
import { AuthSessionVerifier } from './auth/sessions.js';
import { PostgresDatabase } from './db/postgresDatabase.js';
import { PostgresPreferencesRepository } from './repository/postgresPreferencesRepository.js';

console.log(`bootstrapping the service...`);

const config = loadConfig(process.env);
logConfig(config);

const database = new PostgresDatabase(config.db);
const repository = new PostgresPreferencesRepository(database.pool);
const verifier = new AuthSessionVerifier(config.auth);
const app = createApp(repository, verifier);

console.log(`bootstrapping the service... done`);

const server = new HttpServer(app, config.server);
const application = new Application(database, server);
await application.start();
