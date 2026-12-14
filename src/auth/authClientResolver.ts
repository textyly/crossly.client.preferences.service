import { SESSION_COOKIE, unresolvedClient, validatePath } from './consts.js';
import type { SessionResponse } from '@textyly/crossly-client-auth-contracts';
import type { AuthConfig, IClientResolver, ClientResolution } from './types.js';

export class AuthClientResolver implements IClientResolver {
    public constructor(private readonly config: AuthConfig) { }

    public async resolve(sessionId: string): Promise<ClientResolution> {
        const response = await this.askAuth(sessionId);
        if (!response) {
            return unresolvedClient.unavailable;
        }
        if (response.status === 401) {
            return unresolvedClient.invalid;
        }
        if (!response.ok) {
            return unresolvedClient.unavailable;
        }

        const clientId = await this.readClientId(response);
        if (!clientId) {
            return unresolvedClient.unavailable;
        }

        return { result: 'client', clientId };
    }

    private async askAuth(sessionId: string): Promise<Response | undefined> {
        try {
            const url = new URL(validatePath, this.config.url);
            const value = encodeURIComponent(sessionId);
            const headers = { cookie: `${SESSION_COOKIE}=${value}` };
            const signal = AbortSignal.timeout(this.config.timeoutMs);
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
