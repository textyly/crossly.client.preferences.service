import { SESSION_COOKIE, sessionErrors } from './consts.js';
import type { ISessionVerifier, SessionRequest } from './types.js';
import type { NextFunction, RequestHandler, Response } from 'express';

export function requireClient(sessions: ISessionVerifier): RequestHandler {
    return async (req: SessionRequest, res: Response, next: NextFunction): Promise<void> => {
        const sessionId: unknown = req.cookies?.[SESSION_COOKIE];
        if (!isSessionId(sessionId)) {
            res.status(401).json(sessionErrors.missing);
            return;
        }

        const check = await sessions.verify(sessionId);
        if (check.result === 'invalid') {
            res.status(401).json(sessionErrors.invalid);
            return;
        }
        if (check.result === 'unavailable') {
            res.status(503).json(sessionErrors.unavailable);
            return;
        }

        req.clientId = check.clientId;
        next();
    };
}

function isSessionId(value: unknown): value is string {
    return typeof value === 'string' && value.length > 0;
}
