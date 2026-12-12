import pg from 'pg';
import { unavailableStates } from './consts.js';
import type { Pool, QueryResult, QueryResultRow } from 'pg';
import { StorageUnavailable } from '../errors/storageUnavailable.js';

export async function queryDatabase<Row extends QueryResultRow>(
    pool: Pool,
    sql: string,
    values: unknown[],
): Promise<QueryResult<Row>> {
    try {
        return await pool.query<Row>(sql, values);
    } catch (error) {
        if (isUnavailable(error)) {
            throw new StorageUnavailable(error);
        }
        throw error;
    }
}

function isUnavailable(error: unknown): boolean {
    if (!(error instanceof pg.DatabaseError)) {
        return true;
    }

    const state = error.code ?? '';
    return unavailableStates.some((prefix) => state.startsWith(prefix));
}
