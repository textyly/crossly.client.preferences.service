import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';
import type { IPreferencesManager } from './types.js';
import type { IPreferencesRepository } from '../repository/types.js';

const defaults: ClientPreferences = { theme: 'system' };

export class PreferencesManager implements IPreferencesManager {
    public constructor(private readonly repository: IPreferencesRepository) {}

    public async get(clientId: string): Promise<ClientPreferences> {
        return (await this.repository.get(clientId)) ?? { ...defaults };
    }

    public async save(clientId: string, preferences: ClientPreferences): Promise<ClientPreferences> {
        return this.repository.save(clientId, { theme: preferences.theme });
    }

    public async delete(clientId: string): Promise<void> {
        await this.repository.delete(clientId);
    }
}
