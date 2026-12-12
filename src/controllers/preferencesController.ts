import { Router, type Response } from 'express';
import { noPreferencesSaved } from './types.js';
import type { SessionRequest } from '../auth/types.js';
import type { IPreferencesManager } from '../managers/types.js';
import { validatePreferences } from '../validation/validatePreferences.js';
import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';

export class PreferencesController {
    public readonly router: Router = Router();

    public constructor(private readonly manager: IPreferencesManager) {
        this.router.get('/', this.get);
        this.router.put('/', validatePreferences, this.save);
        this.router.delete('/', this.delete);
    }

    private readonly get = async (req: SessionRequest, res: Response): Promise<void> => {
        const clientId = req.clientId as string;
        const preferences = await this.manager.get(clientId);

        if (!preferences) {
            res.status(404).json(noPreferencesSaved);
            return;
        }

        res.json(preferences);
    };

    private readonly save = async (req: SessionRequest, res: Response): Promise<void> => {
        const clientId = req.clientId as string;
        const preferences = req.body as ClientPreferences;
        const saved = await this.manager.save(clientId, preferences);

        res.json(saved);
    };

    private readonly delete = async (req: SessionRequest, res: Response): Promise<void> => {
        const clientId = req.clientId as string;
        await this.manager.delete(clientId);

        res.status(204).end();
    };
}
