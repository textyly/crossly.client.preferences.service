import { join } from 'node:path';
import * as queries from './queries.js';
import type { Pool, PoolClient } from 'pg';
import { migrationLockKey } from './consts.js';
import type { AppliedMigration } from './types.js';
import { readdir, readFile } from 'node:fs/promises';

export async function runMigrations(pool: Pool, directory: string): Promise<string[]> {
    const client = await pool.connect();
    try {
        return await migrateWithLock(client, directory);
    } finally {
        client.release();
    }
}

async function migrateWithLock(client: PoolClient, directory: string): Promise<string[]> {
    const lock = [migrationLockKey];
    await client.query(queries.lockMigrations, lock);
    try {
        return await applyPending(client, directory);
    } finally {
        await client.query(queries.unlockMigrations, lock);
    }
}

async function applyPending(client: PoolClient, directory: string): Promise<string[]> {
    const pending = await findPending(client, directory);
    for (const file of pending) {
        await applyFile(client, directory, file);
    }

    return pending;
}

async function findPending(client: PoolClient, directory: string): Promise<string[]> {
    await client.query(queries.createLedger);
    const { rows } = await client.query<AppliedMigration>(queries.selectApplied);
    const names = rows.map((row) => row.name);
    const applied = new Set(names);

    const entries = await readdir(directory);
    const files = entries.filter((entry) => entry.endsWith('.sql')).sort();

    return files.filter((file) => !applied.has(file));
}

async function applyFile(client: PoolClient, directory: string, file: string): Promise<void> {
    const path = join(directory, file);
    const sql = await readFile(path, 'utf8');

    await client.query(queries.beginTransaction);
    try {
        const values = [file];
        await client.query(sql);
        await client.query(queries.recordApplied, values);
        await client.query(queries.commitTransaction);
    } catch (error) {
        await client.query(queries.rollbackTransaction);
        throw error;
    }
}
