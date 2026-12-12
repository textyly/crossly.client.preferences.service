import type { SessionResponse } from '@textyly/crossly-client-auth-contracts';
import { SESSION_COOKIE, type ISessionVerifier, type SessionCheck } from './types.js';

export class AuthSessionVerifier implements ISessionVerifier {
    public constructor(
        private readonly authUrl: string,
        private readonly timeoutMs: number,
    ) {}

    public async verify(sessionId: string): Promise<SessionCheck> {
        let response: Response;
        try {
            response = await fetch(new URL('/api/v1/auth/validate', this.authUrl), {
                headers: { cookie: `${SESSION_COOKIE}=${encodeURIComponent(sessionId)}` },
                signal: AbortSignal.timeout(this.timeoutMs),
            });
        } catch {
            return { result: 'unavailable' };
        }

        if (response.status === 401) {
            return { result: 'invalid' };
        }
        if (!response.ok) {
            return { result: 'unavailable' };
        }

        const answer: unknown = await response.json().catch(() => undefined);
        const body = answer as Partial<SessionResponse> | undefined;
        if (typeof body?.clientId !== 'string' || body.clientId.length === 0) {
            return { result: 'unavailable' };
        }
        return { result: 'client', clientId: body.clientId };
    }
}
