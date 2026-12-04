import { expect } from 'chai';
import request from 'supertest';
import type {
    ClientPreferences,
    SaveClientPreferencesRequest,
} from '@textyly/crossly-client-preferences-contracts';
import { createApp } from '../../src/createApp.js';
import type { ISessionVerifier, SessionCheck } from '../../src/auth/sessions.js';
import { InMemoryPreferencesRepository } from '../../src/repository/preferencesRepository.js';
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

describe('preferences API (integration, cookie auth)', () => {
    let app: ReturnType<typeof createApp>;

    beforeEach(() => {
        app = createApp(new InMemoryPreferencesRepository(), new StandInSessions());
    });

    it('GET /health returns ok (no auth required)', async () => {
        const response = await request(app).get('/health');
        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal({ status: 'ok' });
    });

    it('rejects /preferences with no session cookie (401)', async () => {
        expect((await request(app).get('/api/v1/preferences')).status).to.equal(401);
        expect((await request(app).patch('/api/v1/preferences').send({ theme: 'dark' })).status).to.equal(
            401,
        );
    });

    it('rejects an invalid/tampered session cookie (401)', async () => {
        const response = await request(app)
            .get('/api/v1/preferences')
            .set('Cookie', 'crossly_session=not-a-session');
        expect(response.status).to.equal(401);
    });

    it("saves then reads back the caller's own preferences", async () => {
        const cookie = await sessionCookie('user-1');
        const payload: SaveClientPreferencesRequest = { theme: 'dark', language: 'bg' };

        const put = await request(app).patch('/api/v1/preferences').set('Cookie', cookie).send(payload);
        expect(put.status).to.equal(200);

        const get = await request(app).get('/api/v1/preferences').set('Cookie', cookie);
        expect(get.status).to.equal(200);
        const body = get.body as ClientPreferences;
        expect(body).to.include({ clientId: 'user-1', theme: 'dark', language: 'bg' });
    });

    it('returns defaults when nothing is saved', async () => {
        const response = await request(app)
            .get('/api/v1/preferences')
            .set('Cookie', await sessionCookie('fresh-user'));

        expect(response.status).to.equal(200);
        expect(response.body as ClientPreferences).to.include({ theme: 'system', language: 'en' });
    });

    it('merges partial updates, preserving unspecified fields', async () => {
        const cookie = await sessionCookie('user-1');
        await request(app)
            .patch('/api/v1/preferences')
            .set('Cookie', cookie)
            .send({ theme: 'dark', language: 'bg' });

        const response = await request(app)
            .patch('/api/v1/preferences')
            .set('Cookie', cookie)
            .send({ theme: 'light' });

        const body = response.body as ClientPreferences;
        expect(body.theme).to.equal('light');
        expect(body.language).to.equal('bg');
    });

    it('scopes preferences to the caller (different cookie = different data)', async () => {
        await request(app)
            .patch('/api/v1/preferences')
            .set('Cookie', await sessionCookie('user-1'))
            .send({ theme: 'dark' });

        const other = await request(app)
            .get('/api/v1/preferences')
            .set('Cookie', await sessionCookie('user-2'));

        expect((other.body as ClientPreferences).theme).to.equal('system'); // defaults
    });

    it('DELETE resets preferences to defaults', async () => {
        const cookie = await sessionCookie('user-1');
        await request(app).patch('/api/v1/preferences').set('Cookie', cookie).send({ theme: 'dark' });

        const deleted = await request(app).delete('/api/v1/preferences').set('Cookie', cookie);
        expect(deleted.status).to.equal(204);

        const after = await request(app).get('/api/v1/preferences').set('Cookie', cookie);
        expect((after.body as ClientPreferences).theme).to.equal('system'); // back to defaults
    });

    it('answers 503 when sessions cannot be checked', async () => {
        const response = await request(app).get('/api/v1/preferences').set('Cookie', 'crossly_session=auth-down');
        expect(response.status).to.equal(503);
    });

    it('rejects an unknown theme with 400', async () => {
        const response = await request(app)
            .patch('/api/v1/preferences')
            .set('Cookie', sessionCookie('user-1'))
            .send({ theme: 'purple' });
        expect(response.status).to.equal(400);
        expect(response.body).to.deep.equal({ error: 'theme must be light, dark or system' });
    });

    it('rejects a save without a body with 400', async () => {
        const response = await request(app).patch('/api/v1/preferences').set('Cookie', sessionCookie('user-1'));
        expect(response.status).to.equal(400);
        expect(response.body).to.deep.equal({ error: 'the body must be a JSON object' });
    });

    it('rejects settings that are not an object with 400', async () => {
        const response = await request(app)
            .patch('/api/v1/preferences')
            .set('Cookie', sessionCookie('user-1'))
            .send({ settings: null });
        expect(response.status).to.equal(400);
        expect(response.body).to.deep.equal({ error: 'settings must be an object' });
    });

    it('rejects a body that is not valid JSON with 400', async () => {
        const response = await request(app)
            .patch('/api/v1/preferences')
            .set('Cookie', sessionCookie('user-1'))
            .set('Content-Type', 'application/json')
            .send('{not json');
        expect(response.status).to.equal(400);
    });

    it('answers 500 when storage fails, and keeps serving', async () => {
        const failing: IPreferencesRepository = {
            save: () => Promise.reject(new Error('storage down')),
            getById: () => Promise.reject(new Error('storage down')),
            getAll: () => Promise.reject(new Error('storage down')),
            edit: () => Promise.reject(new Error('storage down')),
            delete: () => Promise.reject(new Error('storage down')),
        };
        const broken = createApp(failing, new StandInSessions());
        const originalError = console.error;
        console.error = () => {};
        try {
            const first = await request(broken).get('/api/v1/preferences').set('Cookie', sessionCookie('user-1'));
            expect(first.status).to.equal(500);
            expect((await request(broken).get('/health')).status).to.equal(200);
        } finally {
            console.error = originalError;
        }
    });

    it('rejects DELETE with no session cookie (401)', async () => {
        expect((await request(app).delete('/api/v1/preferences')).status).to.equal(401);
    });
});
