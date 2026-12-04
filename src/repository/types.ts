import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';

export interface IPreferencesRepository {
    get(clientId: string): Promise<ClientPreferences | undefined>;
    save(clientId: string, preferences: ClientPreferences): Promise<ClientPreferences>;
    delete(clientId: string): Promise<boolean>;
    checkConnection(): Promise<void>;
}
