import { expect } from 'chai';
import * as consts from './consts.js';
import * as queries from './queries.js';
import type { TestDatabase } from './types.js';
import { createTestDatabase } from './testDatabase.js';
import { PostgresDatabase } from '../../../src/db/postgresDatabase.js';

describe('PostgresDatabase', () => {
    let testDatabase: TestDatabase;
    let database: PostgresDatabase;

    beforeEach(async () => {
        testDatabase = await createTestDatabase();
        const config = { url: testDatabase.url, ...consts.databaseTimeouts };
        database = new PostgresDatabase(config);
    });

    afterEach(async () => {
        await testDatabase.drop();
    });

    it('applies the migrations once connected', async () => {
        await database.connect();
        await database.runMigrations();
        const { rows } = await database.query(queries.selectLedger);
        await database.disconnect();

        expect(rows).to.not.be.empty;
    });

    it('does not limit how long migrations may take', async () => {
        const url = testDatabase.url;
        const config = { url, ...consts.databaseTimeouts, queryTimeoutMs: 1 };
        const hurried = new PostgresDatabase(config);

        await hurried.runMigrations();

        await hurried.disconnect();
        await database.connect();
        const { rows } = await database.query(queries.selectLedger);
        await database.disconnect();
        expect(rows).to.not.be.empty;
    });

    it('refuses queries after it is disconnected', async () => {
        await database.connect();
        await database.disconnect();

        const failure = await database.query(queries.selectLedger).catch((error: unknown) => error);

        expect(failure).to.be.instanceOf(Error);
    });

    it('fails to connect when the database cannot be reached', async () => {
        const url = consts.unreachableDatabaseUrl;
        const config = { url, ...consts.databaseTimeouts };
        const unreachable = new PostgresDatabase(config);

        const failure = await unreachable.connect().catch((error: unknown) => error);
        await unreachable.disconnect();
        await database.disconnect();

        expect(failure).to.be.instanceOf(Error);
    });
});
