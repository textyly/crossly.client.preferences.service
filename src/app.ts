import { MongoClient } from 'mongodb';
import { AuthSessionVerifier } from './auth/sessions.js';
import { loadConfig } from './config.js';
import { createApp } from './createApp.js';
import { MongoPreferencesRepository } from './repository/mongoPreferencesRepository.js';

const { port, mongoUri, mongoDb, authUrl } = loadConfig();

// Entry point: connect to MongoDB, build the app via the shared factory, and listen.
const client = new MongoClient(mongoUri);
await client.connect();

const repository = new MongoPreferencesRepository(client, mongoDb);
const app = createApp(repository, new AuthSessionVerifier(authUrl));

app.listen(port, () => {
    console.log(`crossly.client.preferences.service listening on port ${port}`);
});

export default app;
