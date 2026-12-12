import type { ISessionVerifier, SessionCheck } from './types.js';
import { SESSION_COOKIE, sessionChecks, validatePath } from './consts.js';
import type { SessionResponse } from '@textyly/crossly-client-auth-contracts';

export class AuthSessionVerifier implements ISessionVerifier {
    public constructor(
        private readonly authUrl: string,
        private readonly timeoutMs: number,
    ) {}

    public async verify(sessionId: string): Promise<SessionCheck> {
        const response = await this.askAuth(sessionId);
        if (!response) {
            return sessionChecks.unavailable;
        }
        if (response.status === 401) {
            return sessionChecks.invalid;
        }
        if (!response.ok) {
            return sessionChecks.unavailable;
        }

        const clientId = await this.readClientId(response);
        if (!clientId) {
            return sessionChecks.unavailable;
        }

        return { result: 'client', clientId };
    }

    private async askAuth(sessionId: string): Promise<Response | undefined> {
        try {
            const url = new URL(validatePath, this.authUrl);
            const value = encodeURIComponent(sessionId);
            const headers = { cookie: `${SESSION_COOKIE}=${value}` };
            const signal = AbortSignal.timeout(this.timeoutMs);
            const request = { headers, signal };

            return await fetch(url, request);
        } catch {
            return undefined;
        }
    }

    private async readClientId(response: Response): Promise<string | undefined> {
        const answer: unknown = await response.json().catch(() => undefined);
        const body = answer as Partial<SessionResponse> | undefined;
        const clientId = body?.clientId;

        return typeof clientId === 'string' && clientId.length > 0 ? clientId : undefined;
    }
}
