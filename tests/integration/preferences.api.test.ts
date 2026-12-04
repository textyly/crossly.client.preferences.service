import { expect } from 'chai';
import request from 'supertest';
import { createApp } from '../../src/createApp.js';
import type { ISessionVerifier, SessionCheck } from '../../src/auth/sessions.js';
import { InMemoryPreferencesRepository } from '../support/inMemoryPreferencesRepository.js';
import type { IPreferencesRepository } from '../../src/repository/types.js';

class StandInSessions implements ISessionVerifier {
    public async verify(sessionId: string): Promise<SessionCheck> {
        if (sessionId === 'auth-down') {
            return { result: 'unavailable' };
        }
        if (sessionId.startsWith('session-of-')) {
            return { result: 'client', clientId: sessionId.slice('session-of-'.length) };
        }
        return { result: 'invalid' };
    }
}

function sessionCookie(clientId: string): string {
    return `crossly_session=session-of-${clientId}`;
}

const path = '/api/v1/preferences';

describe('preferences API', () => {
    let app: ReturnType<typeof createApp>;

    beforeEach(() => {
        app = createApp(new InMemoryPreferencesRepository(), new StandInSessions());
    });

    it('answers /health without a session', async () => {
        const response = await request(app).get('/health');
        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal({ status: 'ok' });
    });

    it('answers /ready without a session when the database can be reached', async () => {
        const response = await request(app).get('/ready');
        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal({ status: 'ready' });
    });

    it('rejects requests without a session with 401', async () => {
        expect((await request(app).get(path)).status).to.equal(401);
        expect((await request(app).put(path).send({ theme: 'dark' })).status).to.equal(401);
        expect((await request(app).delete(path)).status).to.equal(401);
    });

    it('rejects a session Auth does not know with 401', async () => {
        expect((await request(app).get(path).set('Cookie', 'crossly_session=not-a-session')).status).to.equal(401);
    });

    it('answers 503 when sessions cannot be checked', async () => {
        expect((await request(app).get(path).set('Cookie', 'crossly_session=auth-down')).status).to.equal(503);
    });

    it('returns the default theme when nothing is saved', async () => {
        const response = await request(app).get(path).set('Cookie', sessionCookie('user-1'));
        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal({ theme: 'system' });
    });

    it('saves the theme and reads it back', async () => {
        const saved = await request(app).put(path).set('Cookie', sessionCookie('user-1')).send({ theme: 'dark' });
        expect(saved.status).to.equal(200);
        expect(saved.body).to.deep.equal({ theme: 'dark' });

        const read = await request(app).get(path).set('Cookie', sessionCookie('user-1'));
        expect(read.body).to.deep.equal({ theme: 'dark' });
    });

    it('keeps each client separate', async () => {
        await request(app).put(path).set('Cookie', sessionCookie('user-1')).send({ theme: 'dark' });
        const other = await request(app).get(path).set('Cookie', sessionCookie('user-2'));
        expect(other.body).to.deep.equal({ theme: 'system' });
    });

    it('DELETE returns the client to the default', async () => {
        await request(app).put(path).set('Cookie', sessionCookie('user-1')).send({ theme: 'dark' });
        expect((await request(app).delete(path).set('Cookie', sessionCookie('user-1'))).status).to.equal(204);
        const read = await request(app).get(path).set('Cookie', sessionCookie('user-1'));
        expect(read.body).to.deep.equal({ theme: 'system' });
    });

    it('rejects a save without a body with 400', async () => {
        const response = await request(app).put(path).set('Cookie', sessionCookie('user-1'));
        expect(response.status).to.equal(400);
        expect(response.body).to.deep.equal({ error: 'the body must be a JSON object' });
    });

    it('rejects a save without a theme with 400', async () => {
        const response = await request(app).put(path).set('Cookie', sessionCookie('user-1')).send({});
        expect(response.status).to.equal(400);
        expect(response.body).to.deep.equal({ error: 'theme must be light, dark or system' });
    });

    it('rejects an unknown theme with 400', async () => {
        const response = await request(app).put(path).set('Cookie', sessionCookie('user-1')).send({ theme: 'purple' });
        expect(response.status).to.equal(400);
    });

    it('rejects a body that is not valid JSON with 400', async () => {
        const response = await request(app)
            .put(path)
            .set('Cookie', sessionCookie('user-1'))
            .set('Content-Type', 'application/json')
            .send('{not json');
        expect(response.status).to.equal(400);
    });

    it('answers 500 when storage fails, and keeps serving', async () => {
        const failing: IPreferencesRepository = {
            get: () => Promise.reject(new Error('storage down')),
            save: () => Promise.reject(new Error('storage down')),
            delete: () => Promise.reject(new Error('storage down')),
            checkConnection: () => Promise.reject(new Error('storage down')),
        };
        const broken = createApp(failing, new StandInSessions());
        const originalError = console.error;
        console.error = () => {};
        try {
            expect((await request(broken).get(path).set('Cookie', sessionCookie('user-1'))).status).to.equal(500);
            expect((await request(broken).get('/health')).status).to.equal(200);
            expect((await request(broken).get('/ready')).status).to.equal(503);
        } finally {
            console.error = originalError;
        }
    });
});
