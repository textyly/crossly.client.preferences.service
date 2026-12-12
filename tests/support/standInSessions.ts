import { sessionPrefix } from './consts.js';
import { sessionChecks } from '../../src/auth/consts.js';
import type { ISessionVerifier, SessionCheck } from '../../src/auth/types.js';

export class StandInSessions implements ISessionVerifier {
    public async verify(sessionId: string): Promise<SessionCheck> {
        if (sessionId === 'auth-down') {
            return sessionChecks.unavailable;
        }
        if (sessionId.startsWith(sessionPrefix)) {
            const clientId = sessionId.slice(sessionPrefix.length);
            return { result: 'client', clientId };
        }

        return sessionChecks.invalid;
    }
}
