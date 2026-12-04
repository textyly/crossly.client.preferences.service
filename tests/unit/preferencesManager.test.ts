import { expect } from 'chai';
import { PreferencesManager } from '../../src/managers/preferencesManager.js';
import { InMemoryPreferencesRepository } from '../../src/repository/preferencesRepository.js';

describe('PreferencesManager', () => {
    let manager: PreferencesManager;

    beforeEach(() => {
        manager = new PreferencesManager(new InMemoryPreferencesRepository());
    });

    it('returns the default theme for a client with nothing saved', async () => {
        expect(await manager.get('user-1')).to.deep.equal({ theme: 'system' });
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
        expect(await manager.get('user-2')).to.deep.equal({ theme: 'system' });
    });

    it('delete returns the client to the default', async () => {
        await manager.save('user-1', { theme: 'dark' });
        await manager.delete('user-1');
        expect(await manager.get('user-1')).to.deep.equal({ theme: 'system' });
    });
});
