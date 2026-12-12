import { expect } from 'chai';
import * as consts from './consts.js';
import * as queries from './queries.js';
import type { TestDatabase } from '../support/types.js';
import { createTestDatabase } from '../support/testDatabase.js';
import { PostgresDatabase } from '../../src/db/postgresDatabase.js';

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

    it('applies the migrations when started', async () => {
        await database.start();
        const { rows } = await database.pool.query(queries.selectLedger);
        await database.stop();

        expect(rows).to.not.be.empty;
    });

    it('refuses queries after it is stopped', async () => {
        await database.start();
        await database.stop();

        const failure = await database.pool.query(queries.selectLedger).catch((error: unknown) => error);

        expect(failure).to.be.instanceOf(Error);
    });
});
