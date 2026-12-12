import { expect } from 'chai';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type pg from 'pg';
import { runMigrations } from '../../src/db/migrate.js';
import { createPool, createTestDatabase, type TestDatabase } from '../support/testDatabase.js';

describe('runMigrations', function () {
    this.timeout(20000);

    let database: TestDatabase;
    let directory: string;
    const pools: pg.Pool[] = [];

    function newPool(): pg.Pool {
        const pool = createPool(database.url);
        pools.push(pool);
        return pool;
    }

    async function migration(name: string, sql: string): Promise<void> {
        await writeFile(join(directory, name), sql);
    }

    async function ledger(pool: pg.Pool): Promise<string[]> {
        const { rows } = await pool.query<{ name: string }>('SELECT name FROM schema_migrations ORDER BY name');
        return rows.map((row) => row.name);
    }

    beforeEach(async () => {
        database = await createTestDatabase();
        directory = await mkdtemp(join(tmpdir(), 'migrations-'));
    });

    afterEach(async () => {
        await Promise.all(pools.splice(0).map((pool) => pool.end()));
        await database.drop();
        await rm(directory, { recursive: true, force: true });
    });

    it('applies the files in name order and records each one', async () => {
        await migration('0010-tenth.sql', "INSERT INTO steps (name) VALUES ('tenth');");
        await migration('0002-second.sql', "INSERT INTO steps (name) VALUES ('second');");
        await migration('0001-first.sql', 'CREATE TABLE steps (id SERIAL PRIMARY KEY, name TEXT NOT NULL);');
        await migration('notes.txt', 'not a migration');
        const pool = newPool();

        const applied = await runMigrations(pool, directory);

        expect(applied).to.deep.equal(['0001-first.sql', '0002-second.sql', '0010-tenth.sql']);
        expect(await ledger(pool)).to.deep.equal(applied);
        const { rows } = await pool.query<{ name: string }>('SELECT name FROM steps ORDER BY id');
        expect(rows.map((row) => row.name)).to.deep.equal(['second', 'tenth']);
    });

    it('applies nothing on a second run', async () => {
        await migration('0001-first.sql', 'CREATE TABLE things (id INT);');
        const pool = newPool();
        await runMigrations(pool, directory);

        expect(await runMigrations(pool, directory)).to.deep.equal([]);
        expect(await ledger(pool)).to.deep.equal(['0001-first.sql']);
    });

    it('applies each migration exactly once when five instances start at the same time', async () => {
        await migration('0001-slow.sql', 'SELECT pg_sleep(0.5); CREATE TABLE once (id INT);');
        await migration('0002-more.sql', 'CREATE TABLE twice (id INT);');

        const results = await Promise.all([1, 2, 3, 4, 5].map(() => runMigrations(newPool(), directory)));

        expect(results.flat().sort()).to.deep.equal(['0001-slow.sql', '0002-more.sql']);
        expect(await ledger(newPool())).to.deep.equal(['0001-slow.sql', '0002-more.sql']);
    });

    it('rolls back a failing migration and records nothing for it', async () => {
        await migration('0001-first.sql', 'CREATE TABLE first (id INT);');
        await migration('0002-broken.sql', 'CREATE TABLE half (id INT); SELECT * FROM missing_table;');
        const pool = newPool();

        let failure: unknown;
        try {
            await runMigrations(pool, directory);
        } catch (error) {
            failure = error;
        }

        expect(failure).to.be.instanceOf(Error);
        expect(await ledger(pool)).to.deep.equal(['0001-first.sql']);
        const { rows } = await pool.query("SELECT to_regclass('half') AS half");
        expect(rows[0].half).to.equal(null);
    });

    it('keeps a migration only if its ledger row is saved too', async () => {
        await migration('0001-unrecordable.sql', `
            CREATE TABLE made (id INT);
            CREATE FUNCTION refuse() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'refused'; END $$;
            CREATE TRIGGER refuse BEFORE INSERT ON schema_migrations FOR EACH ROW EXECUTE FUNCTION refuse();
        `);
        const pool = newPool();

        await runMigrations(pool, directory).catch(() => undefined);

        expect(await ledger(pool)).to.deep.equal([]);
        const { rows } = await pool.query("SELECT to_regclass('made') AS made");
        expect(rows[0].made).to.equal(null);
    });

    it('after a failure is fixed, another instance applies only what is missing', async () => {
        await migration('0001-first.sql', 'CREATE TABLE first (id INT);');
        await migration('0002-second.sql', 'SELECT * FROM missing_table;');
        const failing = newPool();
        await runMigrations(failing, directory).catch(() => undefined);

        await migration('0002-second.sql', 'CREATE TABLE second (id INT);');

        expect(await runMigrations(newPool(), directory)).to.deep.equal(['0002-second.sql']);
        expect(await ledger(failing)).to.deep.equal(['0001-first.sql', '0002-second.sql']);
    });
});
