import { expect } from 'chai';
import * as consts from './consts.js';
import type { AddressInfo } from 'node:net';
import { createServer, type Server } from 'node:http';
import { sessionChecks } from '../../src/auth/consts.js';
import type { SessionCheck } from '../../src/auth/types.js';
import type { AuthAnswer, ReceivedRequest } from './types.js';
import { AuthSessionVerifier } from '../../src/auth/sessions.js';

describe('AuthSessionVerifier', () => {
    let server: Server;
    let authUrl: string;
    let answer: AuthAnswer;
    let received: ReceivedRequest;

    beforeEach(async () => {
        received = {};
        server = createServer((req, res) => {
            received = { url: req.url, cookie: req.headers.cookie };
            res.writeHead(answer.status, consts.jsonHeaders);
            res.end(answer.body);
        });
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        const { port } = server.address() as AddressInfo;
        authUrl = `http://127.0.0.1:${port}`;
    });

    afterEach(async () => {
        await new Promise<void>((resolve) => server.close(() => resolve()));
    });

    function checkSession(url: string, timeoutMs: number): Promise<SessionCheck> {
        const config = { url, timeoutMs };
        const verifier = new AuthSessionVerifier(config);
        return verifier.verify(consts.sessionId);
    }

    it('returns the client id that Auth answers with', async () => {
        const session = { clientId: 'client-1', guest: true };
        answer = { status: 200, body: JSON.stringify(session) };

        const check = await checkSession(authUrl, consts.answerTimeoutMs);

        const expectedCheck = { result: 'client', clientId: 'client-1' };
        const expectedRequest = { url: '/api/v1/auth/validate', cookie: 'crossly_session=session-1' };
        expect(check).to.deep.equal(expectedCheck);
        expect(received).to.deep.equal(expectedRequest);
    });

    it('reports an invalid session when Auth answers 401', async () => {
        answer = consts.authAnswers.unauthorized;

        const check = await checkSession(authUrl, consts.answerTimeoutMs);

        expect(check).to.deep.equal(sessionChecks.invalid);
    });

    it('reports Auth as unavailable when it answers with an error', async () => {
        answer = consts.authAnswers.failed;

        const check = await checkSession(authUrl, consts.answerTimeoutMs);

        expect(check).to.deep.equal(sessionChecks.unavailable);
    });

    it('reports Auth as unavailable when its answer has no client id', async () => {
        answer = consts.authAnswers.withoutClientId;

        const check = await checkSession(authUrl, consts.answerTimeoutMs);

        expect(check).to.deep.equal(sessionChecks.unavailable);
    });

    it('reports Auth as unavailable when it answers too slowly', async () => {
        server.removeAllListeners('request');
        server.on('request', (_req, res) => setTimeout(() => res.end('{}'), consts.slowAnswerMs));

        const check = await checkSession(authUrl, consts.shortAnswerTimeoutMs);

        expect(check).to.deep.equal(sessionChecks.unavailable);
    });

    it('reports Auth as unavailable when it cannot be reached', async () => {
        const check = await checkSession(consts.unreachableAuthUrl, consts.answerTimeoutMs);

        expect(check).to.deep.equal(sessionChecks.unavailable);
    });
});
