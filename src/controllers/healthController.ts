import { Router, type Request, type Response } from 'express';
import type { IPreferencesRepository } from '../repository/types.js';

export class HealthController {
    public readonly router: Router = Router();

    public constructor(private readonly repository: IPreferencesRepository) {
        this.router.get('/health', this.health);
        this.router.get('/ready', this.ready);
    }

    private readonly health = (_req: Request, res: Response): void => {
        res.json({ status: 'ok' });
    };

    private readonly ready = async (_req: Request, res: Response): Promise<void> => {
        try {
            await this.repository.checkConnection();
            res.json({ status: 'ready' });
        } catch {
            res.status(503).json({ status: 'not ready' });
        }
    };
}
