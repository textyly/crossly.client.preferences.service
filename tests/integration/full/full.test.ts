import { expect } from 'chai';
import request from 'supertest';
import { darkTheme } from '../../consts.js';
import type { Guest } from '../auth/types.js';
import { createApp } from '../../../src/createApp.js';
import { authUrl, newGuest } from '../auth/testAuth.js';
import { databaseTimeouts } from '../repository/consts.js';
import type { TestDatabase } from '../repository/types.js';
import { SESSION_COOKIE } from '../../../src/auth/consts.js';
import { createTestDatabase } from '../repository/testDatabase.js';
import { PostgresDatabase } from '../../../src/db/postgresDatabase.js';
import { AuthClientResolver } from '../../../src/auth/authClientResolver.js';
import { authTimeoutMs, preferencesPath, unknownSessionId } from '../auth/consts.js';
import { PostgresPreferencesRepository } from '../../../src/repository/postgresPreferencesRepository.js';

describe('the whole service', () => {
    let testDatabase: TestDatabase;
    let database: PostgresDatabase;
    let app: ReturnType<typeof createApp>;

    beforeEach(async () => {
        testDatabase = await createTestDatabase();
        const config = { url: testDatabase.url, ...databaseTimeouts };
        database = new PostgresDatabase(config);
        await database.runMigrations();
        const repository = new PostgresPreferencesRepository(database);
        const authConfig = { url: authUrl(), timeoutMs: authTimeoutMs };
        const resolver = new AuthClientResolver(authConfig);
        app = createApp(repository, resolver);
    });

    afterEach(async () => {
        await database.disconnect();
        await testDatabase.drop();
    });

    function cookieOf(guest: Guest): string {
        return `${SESSION_COOKIE}=${guest.sessionId}`;
    }

    it('saves the preferences of a guest and gives them back', async () => {
        const guest = await newGuest();
        const cookie = cookieOf(guest);

        const saved = await request(app).put(preferencesPath).set('Cookie', cookie).send(darkTheme);
        const read = await request(app).get(preferencesPath).set('Cookie', cookie);

        expect(saved.status).to.equal(200);
        expect(read.body).to.deep.equal(darkTheme);
    });

    it('keeps the preferences of each guest to themselves', async () => {
        const owner = await newGuest();
        const stranger = await newGuest();
        await request(app).put(preferencesPath).set('Cookie', cookieOf(owner)).send(darkTheme);

        const read = await request(app).get(preferencesPath).set('Cookie', cookieOf(stranger));

        expect(read.status).to.equal(404);
    });

    it('removes them', async () => {
        const guest = await newGuest();
        const cookie = cookieOf(guest);
        await request(app).put(preferencesPath).set('Cookie', cookie).send(darkTheme);

        const removed = await request(app).delete(preferencesPath).set('Cookie', cookie);
        const read = await request(app).get(preferencesPath).set('Cookie', cookie);

        expect(removed.status).to.equal(204);
        expect(read.status).to.equal(404);
    });

    it('refuses a session Auth does not know', async () => {
        const cookie = `${SESSION_COOKIE}=${unknownSessionId}`;

        const read = await request(app).get(preferencesPath).set('Cookie', cookie);

        expect(read.status).to.equal(401);
    });
});
