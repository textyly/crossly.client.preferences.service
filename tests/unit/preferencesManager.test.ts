import { expect } from 'chai';
import { darkTheme } from '../support/consts.js';
import { PreferencesManager } from '../../src/managers/preferencesManager.js';
import { InMemoryPreferencesRepository } from '../support/inMemoryPreferencesRepository.js';

describe('PreferencesManager', () => {
    let manager: PreferencesManager;

    beforeEach(() => {
        const repository = new InMemoryPreferencesRepository();
        manager = new PreferencesManager(repository);
    });

    it('returns nothing for a client with nothing saved', async () => {
        const found = await manager.get('user-1');

        expect(found).to.equal(undefined);
    });

    it('reads back what was saved', async () => {
        await manager.save('user-1', darkTheme);
        const found = await manager.get('user-1');

        expect(found).to.deep.equal(darkTheme);
    });

    it('stores only the theme', async () => {
        const withExtra = { ...darkTheme, extra: 'ignored' };

        const saved = await manager.save('user-1', withExtra);

        expect(saved).to.deep.equal(darkTheme);
    });

    it('keeps each client separate', async () => {
        await manager.save('user-1', darkTheme);
        const other = await manager.get('user-2');

        expect(other).to.equal(undefined);
    });

    it('delete removes what was saved', async () => {
        await manager.save('user-1', darkTheme);
        await manager.delete('user-1');
        const found = await manager.get('user-1');

        expect(found).to.equal(undefined);
    });
});
