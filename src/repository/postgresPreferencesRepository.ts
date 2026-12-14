import type { IDatabase } from '../db/types.js';
import { StorageUnavailable } from '../errors/storageUnavailable.js';
import type { IPreferencesRepository, PreferencesRow } from './types.js';
import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';
import { deletePreferences, pingDatabase, selectPreferences, upsertPreferences } from './queries.js';

export class PostgresPreferencesRepository implements IPreferencesRepository {
    public constructor(private readonly database: IDatabase) {}

    public async get(clientId: string): Promise<ClientPreferences | undefined> {
        const values = [clientId];
        const { rows } = await this.database.query<PreferencesRow>(selectPreferences, values);

        return rows.length > 0 ? { theme: rows[0].theme } : undefined;
    }

    public async save(clientId: string, preferences: ClientPreferences): Promise<ClientPreferences> {
        const values = [clientId, preferences.theme];
        const { rows } = await this.database.query<PreferencesRow>(upsertPreferences, values);

        return { theme: rows[0].theme };
    }

    public async delete(clientId: string): Promise<boolean> {
        const values = [clientId];
        const result = await this.database.query(deletePreferences, values);

        return (result.rowCount ?? 0) === 1;
    }

    public async ready(): Promise<boolean> {
        try {
            await this.database.query(pingDatabase);
            return true;
        } catch (error) {
            const reason = error instanceof StorageUnavailable ? error.reason : error;
            console.error(`the database is not ready: ${reason}`);

            return false;
        }
    }
}
