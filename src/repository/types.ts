import type { ClientPreferences, Theme } from '@textyly/crossly-client-preferences-contracts';

export interface PreferencesRow {
    theme: Theme;
}

export interface IPreferencesRepository {
    get(clientId: string): Promise<ClientPreferences | undefined>;
    save(clientId: string, preferences: ClientPreferences): Promise<ClientPreferences>;
    delete(clientId: string): Promise<boolean>;
    checkConnection(): Promise<void>;
}
