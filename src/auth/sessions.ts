export const SESSION_COOKIE = 'crossly_session';

export type SessionCheck =
    | { result: 'client'; clientId: string }
    | { result: 'invalid' }
    | { result: 'unavailable' };

export interface ISessionVerifier {
    verify(sessionId: string): Promise<SessionCheck>;
}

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

        const body = (await response.json().catch(() => undefined)) as { clientId?: unknown } | undefined;
        if (typeof body?.clientId !== 'string' || body.clientId.length === 0) {
            return { result: 'unavailable' };
        }
        return { result: 'client', clientId: body.clientId };
    }
}
