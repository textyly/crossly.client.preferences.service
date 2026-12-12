import type { Pool } from 'pg';
import { join } from 'node:path';
import { migrationLockKey } from './types.js';
import { readdir, readFile } from 'node:fs/promises';

export async function runMigrations(pool: Pool, directory: string): Promise<string[]> {
    const client = await pool.connect();
    try {
        await client.query('SELECT pg_advisory_lock($1)', [migrationLockKey]);
        try {
            await client.query(
                `CREATE TABLE IF NOT EXISTS schema_migrations (
                    name       TEXT PRIMARY KEY,
                    applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
                )`,
            );
            const { rows } = await client.query<{ name: string }>('SELECT name FROM schema_migrations');
            const applied = new Set(rows.map((row) => row.name));
            const files = (await readdir(directory)).filter((file) => file.endsWith('.sql')).sort();

            const newlyApplied: string[] = [];
            for (const file of files.filter((name) => !applied.has(name))) {
                const sql = await readFile(join(directory, file), 'utf8');
                await client.query('BEGIN');
                try {
                    await client.query(sql);
                    await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
                    await client.query('COMMIT');
                } catch (error) {
                    await client.query('ROLLBACK');
                    throw error;
                }
                newlyApplied.push(file);
            }
            return newlyApplied;
        } finally {
            await client.query('SELECT pg_advisory_unlock($1)', [migrationLockKey]);
        }
    } finally {
        client.release();
    }
}
