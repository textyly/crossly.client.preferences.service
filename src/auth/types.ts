export const SESSION_COOKIE = 'crossly_session';

export type SessionCheck =
    | { result: 'client'; clientId: string }
    | { result: 'invalid' }
    | { result: 'unavailable' };

export interface ISessionVerifier {
    verify(sessionId: string): Promise<SessionCheck>;
}

declare global {
    namespace Express {
        interface Request {
            clientId?: string;
        }
    }
}
