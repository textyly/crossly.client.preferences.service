import type { NextFunction, Request, Response } from 'express';
import type { Theme } from '@textyly/crossly-client-preferences-contracts';

const themes: Record<Theme, true> = { light: true, dark: true, system: true };

export function validatePreferences(req: Request, res: Response, next: NextFunction): void {
    const body: unknown = req.body;
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        res.status(400).json({ error: 'the body must be a JSON object' });
        return;
    }

    const { theme } = body as { theme?: unknown };
    if (typeof theme !== 'string' || !Object.keys(themes).includes(theme)) {
        res.status(400).json({ error: 'theme must be light, dark or system' });
        return;
    }
    next();
}
