import { MongoClient } from 'mongodb';
import { loadConfig } from './config.js';
import { createApp } from './createApp.js';
import { MongoPreferencesRepository } from './repository/mongoPreferencesRepository.js';

const { port, mongoUri } = loadConfig();

// Entry point: connect to MongoDB, build the app via the shared factory, and listen.
const client = new MongoClient(mongoUri);
await client.connect();

const repository = new MongoPreferencesRepository(client);
const app = createApp(repository);

app.listen(port, () => {
    console.log(`crossly.client.preferences.service listening on port ${port}`);
});

export default app;
