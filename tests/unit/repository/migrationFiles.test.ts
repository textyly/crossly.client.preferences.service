import { expect } from 'chai';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as consts from './consts.js';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { MigrationFiles } from '../../../src/db/migrationFiles.js';

describe('MigrationFiles', () => {
    let folder: string;

    beforeEach(async () => {
        const temporary = tmpdir();
        const prefix = join(temporary, consts.temporaryFolderPrefix);
        folder = await mkdtemp(prefix);
    });

    afterEach(async () => {
        await rm(folder, consts.removeFolder);
    });

    async function add(name: string, content: string): Promise<void> {
        const path = join(folder, name);
        await writeFile(path, content);
    }

    it('lists only the SQL files, in name order', async () => {
        await add('0010-tenth.sql', '');
        await add('0002-second.sql', '');
        await add('README.md', '');
        const files = new MigrationFiles(folder);

        const listed = await files.list();

        const expected = ['0002-second.sql', '0010-tenth.sql'];
        expect(listed).to.deep.equal(expected);
    });

    it('reads a file by its name', async () => {
        await add('0001-first.sql', 'CREATE TABLE first (id INT);');
        const files = new MigrationFiles(folder);

        const content = await files.read('0001-first.sql');

        expect(content).to.equal('CREATE TABLE first (id INT);');
    });
});
