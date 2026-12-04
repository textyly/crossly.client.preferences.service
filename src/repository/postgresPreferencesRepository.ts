import type { Pool } from 'pg';
import type { ClientPreferences, Theme } from '@textyly/crossly-client-preferences-contracts';
import type { IPreferencesRepository } from './types.js';

interface PreferencesRow {
    client_id: string;
    theme: Theme;
    language: string;
    settings: Record<string, unknown>;
}

const columns = 'client_id, theme, language, settings';

export class PostgresPreferencesRepository implements IPreferencesRepository {
    public constructor(private readonly pool: Pool) {}

    public async save(preferences: ClientPreferences): Promise<ClientPreferences> {
        const { rows } = await this.pool.query<PreferencesRow>(
            `INSERT INTO client_preferences (client_id, theme, language, settings)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (client_id) DO UPDATE
                SET theme = EXCLUDED.theme,
                    language = EXCLUDED.language,
                    settings = EXCLUDED.settings,
                    updated_at = now()
             RETURNING ${columns}`,
            [preferences.clientId, preferences.theme, preferences.language, JSON.stringify(preferences.settings)],
        );
        return toPreferences(rows[0]);
    }

    public async getById(clientId: string): Promise<ClientPreferences | undefined> {
        const { rows } = await this.pool.query<PreferencesRow>(
            `SELECT ${columns} FROM client_preferences WHERE client_id = $1`,
            [clientId],
        );
        return rows.length > 0 ? toPreferences(rows[0]) : undefined;
    }

    public async getAll(): Promise<ReadonlyArray<ClientPreferences>> {
        const { rows } = await this.pool.query<PreferencesRow>(
            `SELECT ${columns} FROM client_preferences ORDER BY client_id`,
        );
        return rows.map(toPreferences);
    }

    public async edit(
        clientId: string,
        changes: Partial<ClientPreferences>,
    ): Promise<ClientPreferences | undefined> {
        const { rows } = await this.pool.query<PreferencesRow>(
            `UPDATE client_preferences
                SET theme = COALESCE($2, theme),
                    language = COALESCE($3, language),
                    settings = COALESCE($4::jsonb, settings),
                    updated_at = now()
              WHERE client_id = $1
             RETURNING ${columns}`,
            [
                clientId,
                changes.theme ?? null,
                changes.language ?? null,
                changes.settings === undefined ? null : JSON.stringify(changes.settings),
            ],
        );
        return rows.length > 0 ? toPreferences(rows[0]) : undefined;
    }

    public async delete(clientId: string): Promise<boolean> {
        const result = await this.pool.query('DELETE FROM client_preferences WHERE client_id = $1', [clientId]);
        return (result.rowCount ?? 0) === 1;
    }
}

function toPreferences(row: PreferencesRow): ClientPreferences {
    return { clientId: row.client_id, theme: row.theme, language: row.language, settings: row.settings };
}
