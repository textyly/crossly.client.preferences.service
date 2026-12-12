import type { IPreferencesRepository } from '../../src/repository/types.js';
import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';

export class InMemoryPreferencesRepository implements IPreferencesRepository {
    private readonly store: Map<string, ClientPreferences> = new Map();

    public async get(clientId: string): Promise<ClientPreferences | undefined> {
        const found = this.store.get(clientId);
        return found ? { ...found } : undefined;
    }

    public async save(clientId: string, preferences: ClientPreferences): Promise<ClientPreferences> {
        const stored = { ...preferences };
        this.store.set(clientId, stored);

        return { ...preferences };
    }

    public async delete(clientId: string): Promise<boolean> {
        return this.store.delete(clientId);
    }

    public async ready(): Promise<boolean> {
        return true;
    }
}
