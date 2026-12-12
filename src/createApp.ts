import cookieParser from 'cookie-parser';
import express, { type Express } from 'express';
import { requireClient } from './auth/requireClient.js';
import { handleErrors } from './errors/handleErrors.js';
import type { ISessionVerifier } from './auth/types.js';
import type { IPreferencesRepository } from './repository/types.js';
import { HealthController } from './controllers/healthController.js';
import { PreferencesManager } from './managers/preferencesManager.js';
import { PreferencesController } from './controllers/preferencesController.js';

export function createApp(repository: IPreferencesRepository, sessions: ISessionVerifier): Express {
    const app = express();

    app.use(express.json());
    app.use(cookieParser());

    const healthController = new HealthController(repository);
    app.use(healthController.router);

    const manager = new PreferencesManager(repository);
    const preferencesController = new PreferencesController(manager);

    const clientRequired = requireClient(sessions);

    app.use('/api/v1/preferences', clientRequired, preferencesController.router);
    app.use(handleErrors);

    return app;
}
