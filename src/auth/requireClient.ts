import type { NextFunction, RequestHandler, Response } from 'express';
import { SESSION_COOKIE, type ISessionVerifier, type SessionRequest } from './types.js';

export function requireClient(sessions: ISessionVerifier): RequestHandler {
    return async (req: SessionRequest, res: Response, next: NextFunction): Promise<void> => {
        const sessionId: unknown = req.cookies?.[SESSION_COOKIE];
        if (typeof sessionId !== 'string' || sessionId.length === 0) {
            res.status(401).json({ error: 'no session' });
            return;
        }

        const check = await sessions.verify(sessionId);
        if (check.result === 'invalid') {
            res.status(401).json({ error: 'invalid or expired session' });
            return;
        }
        if (check.result === 'unavailable') {
            res.status(503).json({ error: 'sessions cannot be checked right now' });
            return;
        }

        req.clientId = check.clientId;
        next();
    };
}
