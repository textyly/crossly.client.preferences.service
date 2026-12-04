import { expect } from 'chai';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { AuthSessionVerifier } from '../../src/auth/sessions.js';

describe('AuthSessionVerifier', () => {
    let server: Server;
    let authUrl: string;
    let reply: { status: number; body: string };
    let received: { url?: string; cookie?: string };

    beforeEach(async () => {
        received = {};
        server = createServer((req, res) => {
            received = { url: req.url, cookie: req.headers.cookie };
            res.writeHead(reply.status, { 'content-type': 'application/json' });
            res.end(reply.body);
        });
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        authUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    afterEach(async () => {
        await new Promise<void>((resolve) => server.close(() => resolve()));
    });

    it('returns the client id that Auth answers with', async () => {
        reply = { status: 200, body: JSON.stringify({ clientId: 'client-1', guest: true }) };

        const check = await new AuthSessionVerifier(authUrl, 2000).verify('session-1');

        expect(check).to.deep.equal({ result: 'client', clientId: 'client-1' });
        expect(received).to.deep.equal({ url: '/api/v1/auth/validate', cookie: 'crossly_session=session-1' });
    });

    it('reports an invalid session when Auth answers 401', async () => {
        reply = { status: 401, body: '{}' };
        expect(await new AuthSessionVerifier(authUrl, 2000).verify('session-1')).to.deep.equal({ result: 'invalid' });
    });

    it('reports Auth as unavailable when it answers with an error', async () => {
        reply = { status: 500, body: '{}' };
        expect(await new AuthSessionVerifier(authUrl, 2000).verify('session-1')).to.deep.equal({ result: 'unavailable' });
    });

    it('reports Auth as unavailable when its answer has no client id', async () => {
        reply = { status: 200, body: '{}' };
        expect(await new AuthSessionVerifier(authUrl, 2000).verify('session-1')).to.deep.equal({ result: 'unavailable' });
    });

    it('reports Auth as unavailable when it answers too slowly', async () => {
        server.removeAllListeners('request');
        server.on('request', (_req, res) => setTimeout(() => res.end('{}'), 500));
        expect(await new AuthSessionVerifier(authUrl, 50).verify('session-1')).to.deep.equal({ result: 'unavailable' });
    });

    it('reports Auth as unavailable when it cannot be reached', async () => {
        const unreachable = new AuthSessionVerifier('http://127.0.0.1:1', 2000);
        expect(await unreachable.verify('session-1')).to.deep.equal({ result: 'unavailable' });
    });
});
