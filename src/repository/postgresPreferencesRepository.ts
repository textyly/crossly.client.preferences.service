import type { Pool } from 'pg';
import type { ClientPreferences, Theme } from '@textyly/crossly-client-preferences-contracts';
import type { IPreferencesRepository } from './types.js';

interface PreferencesRow {
    theme: Theme;
}

export class PostgresPreferencesRepository implements IPreferencesRepository {
    public constructor(private readonly pool: Pool) {}

    public async get(clientId: string): Promise<ClientPreferences | undefined> {
        const { rows } = await this.pool.query<PreferencesRow>(
            'SELECT theme FROM client_preferences WHERE client_id = $1',
            [clientId],
        );
        return rows.length > 0 ? { theme: rows[0].theme } : undefined;
    }

    public async save(clientId: string, preferences: ClientPreferences): Promise<ClientPreferences> {
        const { rows } = await this.pool.query<PreferencesRow>(
            `INSERT INTO client_preferences (client_id, theme)
             VALUES ($1, $2)
             ON CONFLICT (client_id) DO UPDATE
                SET theme = EXCLUDED.theme,
                    updated_at = now()
             RETURNING theme`,
            [clientId, preferences.theme],
        );
        return { theme: rows[0].theme };
    }

    public async delete(clientId: string): Promise<boolean> {
        const result = await this.pool.query('DELETE FROM client_preferences WHERE client_id = $1', [clientId]);
        return (result.rowCount ?? 0) === 1;
    }

    public async checkConnection(): Promise<void> {
        await this.pool.query('SELECT 1');
    }
}
