import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import { PreferencesController } from './controllers/preferencesController.js';
import { PreferencesManager } from './managers/preferencesManager.js';
import { requireClient } from './auth/requireClient.js';
import type { ISessionVerifier } from './auth/sessions.js';
import type { IPreferencesRepository } from './repository/types.js';

/**
 * Builds the configured Express application (JSON + cookie parsing, /health, and the cookie-protected preferences routes) for a given
 * repository, WITHOUT binding a port.
 *
 * The entry point (app.ts) and the integration tests share this factory so they
 * exercise the same wiring; only the injected repository differs (Postgres at
 * runtime, in-memory in tests).
 */
export function createApp(repository: IPreferencesRepository, sessions: ISessionVerifier): Express {
    const app = express();

    app.use(express.json());
    app.use(cookieParser());

    app.get('/health', (_req: Request, res: Response) => {
        res.json({ status: 'ok' });
    });

    const manager = new PreferencesManager(repository);
    const controller = new PreferencesController(manager);
    app.use('/api/v1/preferences', requireClient(sessions), controller.router);

    app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
        const status = (error as { status?: unknown }).status;
        if (typeof status === 'number' && status >= 400 && status < 500) {
            res.status(status).json({ error: 'bad request' });
            return;
        }
        console.error(error);
        res.status(500).json({ error: 'internal error' });
    });

    return app;
}
