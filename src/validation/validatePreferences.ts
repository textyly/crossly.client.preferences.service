import type { UncheckedPreferences } from './types.js';
import { themes, validationErrors } from './consts.js';
import type { NextFunction, Request, Response } from 'express';

export function validatePreferences(req: Request, res: Response, next: NextFunction): void {
    const body: unknown = req.body;
    if (!isJsonObject(body)) {
        res.status(400).json(validationErrors.notAnObject);
        return;
    }

    if (!isTheme(body.theme)) {
        res.status(400).json(validationErrors.unknownTheme);
        return;
    }

    next();
}

function isJsonObject(value: unknown): value is UncheckedPreferences {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTheme(value: unknown): boolean {
    const allowed = Object.keys(themes);
    return typeof value === 'string' && allowed.includes(value);
}
