import { expect } from 'chai';
import { countPreferences } from './queries.js';
import { createTestDatabase } from './testDatabase.js';
import { darkTheme, lightTheme } from '../../consts.js';
import type { DatabaseFailure, TestDatabase } from './types.js';
import { PostgresDatabase } from '../../../src/db/postgresDatabase.js';
import { StorageUnavailable } from '../../../src/errors/storageUnavailable.js';
import { checkViolation, databaseTimeouts, unreachableDatabaseUrl } from './consts.js';
import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';
import { PostgresPreferencesRepository } from '../../../src/repository/postgresPreferencesRepository.js';

describe('PostgresPreferencesRepository', () => {
    let testDatabase: TestDatabase;
    let database: PostgresDatabase;
    let repository: PostgresPreferencesRepository;

    beforeEach(async () => {
        testDatabase = await createTestDatabase();
        database = connectTo(testDatabase.url);
        const originalLog = console.log;
        console.log = () => {};
        await database.runMigrations();
        console.log = originalLog;
        repository = new PostgresPreferencesRepository(database);
    });

    afterEach(async () => {
        const originalLog = console.log;
        console.log = () => {};
        await database.disconnect();
        console.log = originalLog;
        await testDatabase.drop();
    });

    it('returns undefined for an unknown client', async () => {
        const found = await repository.get('missing');

        expect(found).to.equal(undefined);
    });

    it('saves and reads back a client\'s preferences', async () => {
        const saved = await repository.save('user-1', darkTheme);
        const found = await repository.get('user-1');

        expect(saved).to.deep.equal(darkTheme);
        expect(found).to.deep.equal(darkTheme);
    });

    it('replaces the preferences on a second save', async () => {
        await repository.save('user-1', darkTheme);
        await repository.save('user-1', lightTheme);
        const found = await repository.get('user-1');
        const { rows } = await database.query(countPreferences);

        expect(found).to.deep.equal(lightTheme);
        expect(rows[0].count).to.equal(1);
    });

    it('keeps clients apart', async () => {
        await repository.save('user-1', darkTheme);
        await repository.save('user-2', lightTheme);
        const first = await repository.get('user-1');
        const second = await repository.get('user-2');

        expect(first).to.deep.equal(darkTheme);
        expect(second).to.deep.equal(lightTheme);
    });

    it('deletes a client and reports whether something was removed', async () => {
        await repository.save('user-1', darkTheme);
        const first = await repository.delete('user-1');
        const second = await repository.delete('user-1');
        const found = await repository.get('user-1');

        expect(first).to.equal(true);
        expect(second).to.equal(false);
        expect(found).to.equal(undefined);
    });

    it('lets the database refuse a theme it does not know', async () => {
        const purple = { theme: 'purple' } as unknown as ClientPreferences;

        const failure = await repository.save('user-1', purple).catch((error: unknown) => error);

        const { code } = failure as DatabaseFailure;
        expect(code).to.equal(checkViolation);
    });

    it('reports the database as unavailable when it cannot be reached', async () => {
        const unreachable = connectTo(unreachableDatabaseUrl);
        const cutOff = new PostgresPreferencesRepository(unreachable);

        const failure = await cutOff.get('user-1').catch((error: unknown) => error);

        expect(failure).to.be.instanceOf(StorageUnavailable);
        await unreachable.disconnect();
    });

    it('is ready when the database can be reached', async () => {
        const isReady = await repository.ready();

        expect(isReady).to.equal(true);
    });

    it('is not ready when the database cannot be reached', async () => {
        const unreachable = connectTo(unreachableDatabaseUrl);
        const cutOff = new PostgresPreferencesRepository(unreachable);

        const isReady = await cutOff.ready();

        expect(isReady).to.equal(false);
        await unreachable.disconnect();
    });
});

function connectTo(url: string): PostgresDatabase {
    const config = { url, ...databaseTimeouts };
    return new PostgresDatabase(config);
}
