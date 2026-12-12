import { expect } from 'chai';
import { PreferencesManager } from '../../src/managers/preferencesManager.js';
import { InMemoryPreferencesRepository } from '../support/inMemoryPreferencesRepository.js';

describe('PreferencesManager', () => {
    let manager: PreferencesManager;

    beforeEach(() => {
        manager = new PreferencesManager(new InMemoryPreferencesRepository());
    });

    it('returns nothing for a client with nothing saved', async () => {
        expect(await manager.get('user-1')).to.equal(undefined);
    });

    it('reads back what was saved', async () => {
        await manager.save('user-1', { theme: 'dark' });
        expect(await manager.get('user-1')).to.deep.equal({ theme: 'dark' });
    });

    it('stores only the theme', async () => {
        const saved = await manager.save('user-1', { theme: 'dark', extra: 'ignored' } as never);
        expect(saved).to.deep.equal({ theme: 'dark' });
    });

    it('keeps each client separate', async () => {
        await manager.save('user-1', { theme: 'dark' });
        expect(await manager.get('user-2')).to.equal(undefined);
    });

    it('delete removes what was saved', async () => {
        await manager.save('user-1', { theme: 'dark' });
        await manager.delete('user-1');
        expect(await manager.get('user-1')).to.equal(undefined);
    });
});
