import type { Request } from 'express';

export type SessionCheck =
    | { result: 'client'; clientId: string }
    | { result: 'invalid' }
    | { result: 'unavailable' };

export interface ISessionVerifier {
    verify(sessionId: string): Promise<SessionCheck>;
}

export interface SessionRequest extends Request {
    clientId?: string;
}
