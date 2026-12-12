export const selectPreferences = 'SELECT theme FROM client_preferences WHERE client_id = $1';

export const upsertPreferences = `INSERT INTO client_preferences (client_id, theme)
    VALUES ($1, $2)
    ON CONFLICT (client_id) DO UPDATE
        SET theme = EXCLUDED.theme,
            updated_at = now()
    RETURNING theme`;

export const deletePreferences = 'DELETE FROM client_preferences WHERE client_id = $1';

export const pingDatabase = 'SELECT 1';
