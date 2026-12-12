import * as queries from './queries.js';
import type { Pool, PoolClient } from 'pg';
import { migrationLockKey } from './consts.js';
import type { AppliedMigration } from './types.js';
import type { MigrationFiles } from './migrationFiles.js';

export async function runMigrations(pool: Pool, files: MigrationFiles): Promise<string[]> {
    const client = await pool.connect();
    try {
        return await migrateWithLock(client, files);
    } finally {
        client.release();
    }
}

async function migrateWithLock(client: PoolClient, files: MigrationFiles): Promise<string[]> {
    const lock = [migrationLockKey];
    await client.query(queries.lockMigrations, lock);
    try {
        return await applyPending(client, files);
    } finally {
        await client.query(queries.unlockMigrations, lock);
    }
}

async function applyPending(client: PoolClient, files: MigrationFiles): Promise<string[]> {
    const pending = await findPending(client, files);
    for (const file of pending) {
        await applyFile(client, files, file);
    }

    return pending;
}

async function findPending(client: PoolClient, files: MigrationFiles): Promise<string[]> {
    await client.query(queries.createLedger);
    const { rows } = await client.query<AppliedMigration>(queries.selectApplied);
    const names = rows.map((row) => row.name);
    const applied = new Set(names);

    const available = await files.list();
    return available.filter((file) => !applied.has(file));
}

async function applyFile(client: PoolClient, files: MigrationFiles, file: string): Promise<void> {
    const sql = await files.read(file);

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
