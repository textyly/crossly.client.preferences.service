import type { NextFunction, Request, Response } from 'express';

const themes: ReadonlySet<string> = new Set(['light', 'dark', 'system']);

function problemWith(body: unknown): string | undefined {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return 'the body must be a JSON object';
    }
    const { theme, language, settings } = body as Record<string, unknown>;
    if (theme !== undefined && (typeof theme !== 'string' || !themes.has(theme))) {
        return 'theme must be light, dark or system';
    }
    if (language !== undefined && typeof language !== 'string') {
        return 'language must be a string';
    }
    if (settings !== undefined && (typeof settings !== 'object' || settings === null || Array.isArray(settings))) {
        return 'settings must be an object';
    }
    return undefined;
}

export function validateSavePreferences(req: Request, res: Response, next: NextFunction): void {
    const problem = problemWith(req.body);
    if (problem !== undefined) {
        res.status(400).json({ error: problem });
        return;
    }
    next();
}
