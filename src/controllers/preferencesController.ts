import { Router, type Request, type Response } from 'express';
import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';
import type { IPreferencesManager } from '../managers/types.js';
import { validatePreferences } from '../validation/validatePreferences.js';

export class PreferencesController {
    public readonly router: Router = Router();

    public constructor(private readonly manager: IPreferencesManager) {
        this.router.get('/', this.get);
        this.router.put('/', validatePreferences, this.save);
        this.router.delete('/', this.delete);
    }

    private readonly get = async (req: Request, res: Response): Promise<void> => {
        const preferences = await this.manager.get(req.clientId as string);
        if (!preferences) {
            res.status(404).json({ error: 'no preferences saved' });
            return;
        }
        res.json(preferences);
    };

    private readonly save = async (req: Request, res: Response): Promise<void> => {
        res.json(await this.manager.save(req.clientId as string, req.body as ClientPreferences));
    };

    private readonly delete = async (req: Request, res: Response): Promise<void> => {
        await this.manager.delete(req.clientId as string);
        res.status(204).end();
    };
}
