import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';
import type { IPreferencesRepository } from '../../src/repository/types.js';

export class InMemoryPreferencesRepository implements IPreferencesRepository {
    private readonly store: Map<string, ClientPreferences> = new Map();

    public async get(clientId: string): Promise<ClientPreferences | undefined> {
        const found = this.store.get(clientId);
        return found ? { ...found } : undefined;
    }

    public async save(clientId: string, preferences: ClientPreferences): Promise<ClientPreferences> {
        this.store.set(clientId, { ...preferences });
        return { ...preferences };
    }

    public async delete(clientId: string): Promise<boolean> {
        return this.store.delete(clientId);
    }

    public async checkConnection(): Promise<void> {}
}
