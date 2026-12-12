import type { Pool } from 'pg';
import { queryDatabase } from '../db/queryDatabase.js';
import type { IPreferencesRepository, PreferencesRow } from './types.js';
import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';
import { deletePreferences, pingDatabase, selectPreferences, upsertPreferences } from './queries.js';

export class PostgresPreferencesRepository implements IPreferencesRepository {
    public constructor(private readonly pool: Pool) {}

    public async get(clientId: string): Promise<ClientPreferences | undefined> {
        const values = [clientId];
        const { rows } = await queryDatabase<PreferencesRow>(this.pool, selectPreferences, values);

        return rows.length > 0 ? { theme: rows[0].theme } : undefined;
    }

    public async save(clientId: string, preferences: ClientPreferences): Promise<ClientPreferences> {
        const values = [clientId, preferences.theme];
        const { rows } = await queryDatabase<PreferencesRow>(this.pool, upsertPreferences, values);

        return { theme: rows[0].theme };
    }

    public async delete(clientId: string): Promise<boolean> {
        const values = [clientId];
        const result = await queryDatabase(this.pool, deletePreferences, values);

        return (result.rowCount ?? 0) === 1;
    }

    public async ready(): Promise<boolean> {
        try {
            await this.pool.query(pingDatabase);
            return true;
        } catch {
            return false;
        }
    }
}
