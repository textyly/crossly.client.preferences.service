import { expect } from 'chai';
import { join } from 'node:path';
import type pg from 'pg';
import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';
import { runMigrations } from '../../src/db/migrate.js';
import { PostgresPreferencesRepository } from '../../src/repository/postgresPreferencesRepository.js';
import { createPool, createTestDatabase, type TestDatabase } from '../support/testDatabase.js';

describe('PostgresPreferencesRepository', function () {
    this.timeout(20000);

    let database: TestDatabase;
    let pool: pg.Pool;
    let repository: PostgresPreferencesRepository;

    beforeEach(async () => {
        database = await createTestDatabase();
        pool = createPool(database.url);
        await runMigrations(pool, join(process.cwd(), 'migrations'));
        repository = new PostgresPreferencesRepository(pool);
    });

    afterEach(async () => {
        await pool.end();
        await database.drop();
    });

    it('returns undefined for an unknown client', async () => {
        expect(await repository.get('missing')).to.equal(undefined);
    });

    it('saves and reads back a client\'s preferences', async () => {
        expect(await repository.save('user-1', { theme: 'dark' })).to.deep.equal({ theme: 'dark' });
        expect(await repository.get('user-1')).to.deep.equal({ theme: 'dark' });
    });

    it('replaces the preferences on a second save', async () => {
        await repository.save('user-1', { theme: 'dark' });
        await repository.save('user-1', { theme: 'light' });
        expect(await repository.get('user-1')).to.deep.equal({ theme: 'light' });
        const { rows } = await pool.query('SELECT count(*)::int AS count FROM client_preferences');
        expect(rows[0].count).to.equal(1);
    });

    it('keeps clients apart', async () => {
        await repository.save('user-1', { theme: 'dark' });
        await repository.save('user-2', { theme: 'light' });
        expect(await repository.get('user-1')).to.deep.equal({ theme: 'dark' });
        expect(await repository.get('user-2')).to.deep.equal({ theme: 'light' });
    });

    it('deletes a client and reports whether something was removed', async () => {
        await repository.save('user-1', { theme: 'dark' });
        expect(await repository.delete('user-1')).to.equal(true);
        expect(await repository.delete('user-1')).to.equal(false);
        expect(await repository.get('user-1')).to.equal(undefined);
    });

    it('lets the database refuse a theme it does not know', async () => {
        let failure: unknown;
        try {
            await repository.save('user-1', { theme: 'purple' } as unknown as ClientPreferences);
        } catch (error) {
            failure = error;
        }
        expect((failure as { code?: string }).code).to.equal('23514');
    });

    it('reports that the database can be reached', async () => {
        await repository.checkConnection();
    });
});
