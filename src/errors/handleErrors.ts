import type { NextFunction, Request, Response } from 'express';

export function handleErrors(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
    const status = (error as { status?: unknown }).status;
    if (typeof status === 'number' && status >= 400 && status < 500) {
        res.status(status).json({ error: 'bad request' });
        return;
    }
    console.error(error);
    res.status(500).json({ error: 'internal error' });
}
