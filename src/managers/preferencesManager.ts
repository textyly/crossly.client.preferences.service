import type { IPreferencesManager } from './types.js';
import type { IPreferencesRepository } from '../repository/types.js';
import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';

export class PreferencesManager implements IPreferencesManager {
    public constructor(private readonly repository: IPreferencesRepository) {}

    public async get(clientId: string): Promise<ClientPreferences | undefined> {
        return this.repository.get(clientId);
    }

    public async save(clientId: string, preferences: ClientPreferences): Promise<ClientPreferences> {
        const stored = { theme: preferences.theme };
        return this.repository.save(clientId, stored);
    }

    public async delete(clientId: string): Promise<void> {
        await this.repository.delete(clientId);
    }
}
