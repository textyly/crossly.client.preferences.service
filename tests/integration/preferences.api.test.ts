import { expect } from 'chai';
import request from 'supertest';
import { darkTheme } from '../support/consts.js';
import { createApp } from '../../src/createApp.js';
import { errorAnswers } from '../../src/errors/consts.js';
import { validationErrors } from '../../src/validation/consts.js';
import { StandInClientResolver } from '../support/standInClientResolver.js';
import type { IPreferencesRepository } from '../../src/repository/types.js';
import { healthAnswers, noPreferencesSaved } from '../../src/controllers/consts.js';
import { InMemoryPreferencesRepository } from '../support/inMemoryPreferencesRepository.js';
import { cookies, databaseGone, emptyBody, preferencesPath, storageDown, unknownTheme } from './consts.js';

describe('preferences API', () => {
    let app: ReturnType<typeof createApp>;

    beforeEach(() => {
        const repository = new InMemoryPreferencesRepository();
        const resolver = new StandInClientResolver();
        app = createApp(repository, resolver);
    });

    function read(cookie: string) {
        return request(app).get(preferencesPath).set('Cookie', cookie);
    }

    function write(cookie: string, body: object) {
        return request(app).put(preferencesPath).set('Cookie', cookie).send(body);
    }

    function remove(cookie: string) {
        return request(app).delete(preferencesPath).set('Cookie', cookie);
    }

    it('answers /health without a session', async () => {
        const response = await request(app).get('/health');

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal(healthAnswers.healthy);
    });

    it('answers /ready without a session when the database can be reached', async () => {
        const response = await request(app).get('/ready');

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal(healthAnswers.ready);
    });

    it('rejects requests without a session with 401', async () => {
        const reading = await request(app).get(preferencesPath);
        const writing = await request(app).put(preferencesPath).send(darkTheme);
        const removing = await request(app).delete(preferencesPath);

        expect(reading.status).to.equal(401);
        expect(writing.status).to.equal(401);
        expect(removing.status).to.equal(401);
    });

    it('rejects a session Auth does not know with 401', async () => {
        const response = await read(cookies.unknown);

        expect(response.status).to.equal(401);
    });

    it('answers 503 when sessions cannot be checked', async () => {
        const response = await read(cookies.authDown);

        expect(response.status).to.equal(503);
    });

    it('answers 404 when nothing is saved', async () => {
        const response = await read(cookies.userOne);

        expect(response.status).to.equal(404);
        expect(response.body).to.deep.equal(noPreferencesSaved);
    });

    it('saves the theme and reads it back', async () => {
        const saved = await write(cookies.userOne, darkTheme);
        const found = await read(cookies.userOne);

        expect(saved.status).to.equal(200);
        expect(saved.body).to.deep.equal(darkTheme);
        expect(found.body).to.deep.equal(darkTheme);
    });

    it('keeps each client separate', async () => {
        await write(cookies.userOne, darkTheme);
        const other = await read(cookies.userTwo);

        expect(other.status).to.equal(404);
    });

    it('DELETE removes what was saved', async () => {
        await write(cookies.userOne, darkTheme);
        const removed = await remove(cookies.userOne);
        const found = await read(cookies.userOne);

        expect(removed.status).to.equal(204);
        expect(found.status).to.equal(404);
    });

    it('rejects a save without a body with 400', async () => {
        const response = await request(app).put(preferencesPath).set('Cookie', cookies.userOne);

        expect(response.status).to.equal(400);
        expect(response.body).to.deep.equal(validationErrors.notAnObject);
    });

    it('rejects a save without a theme with 400', async () => {
        const response = await write(cookies.userOne, emptyBody);

        expect(response.status).to.equal(400);
        expect(response.body).to.deep.equal(validationErrors.unknownTheme);
    });

    it('rejects an unknown theme with 400', async () => {
        const response = await write(cookies.userOne, unknownTheme);

        expect(response.status).to.equal(400);
    });

    it('rejects a body that is not valid JSON with 400', async () => {
        const response = await request(app)
            .put(preferencesPath)
            .set('Cookie', cookies.userOne)
            .set('Content-Type', 'application/json')
            .send('{not json');

        expect(response.status).to.equal(400);
    });

    it('answers 503 when the database cannot be used', async () => {
        const fail = () => Promise.reject(databaseGone);
        const unavailable: IPreferencesRepository = {
            get: fail,
            save: fail,
            delete: fail,
            ready: () => Promise.resolve(false),
        };
        const resolver = new StandInClientResolver();
        app = createApp(unavailable, resolver);

        const originalError = console.error;
        console.error = () => {};
        try {
            const found = await read(cookies.userOne);

            expect(found.status).to.equal(503);
            expect(found.body).to.deep.equal(errorAnswers.unavailable);
        } finally {
            console.error = originalError;
        }
    });

    it('answers 500 when storage fails, and keeps serving', async () => {
        const fail = () => Promise.reject(storageDown);
        const failing: IPreferencesRepository = {
            get: fail,
            save: fail,
            delete: fail,
            ready: () => Promise.resolve(false),
        };
        const resolver = new StandInClientResolver();
        app = createApp(failing, resolver);

        const originalError = console.error;
        console.error = () => {};
        try {
            const found = await read(cookies.userOne);
            const health = await request(app).get('/health');
            const ready = await request(app).get('/ready');

            expect(found.status).to.equal(500);
            expect(health.status).to.equal(200);
            expect(ready.status).to.equal(503);
        } finally {
            console.error = originalError;
        }
    });
});
