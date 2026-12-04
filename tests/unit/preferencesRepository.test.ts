import { expect } from 'chai';
import { InMemoryPreferencesRepository } from '../../src/repository/preferencesRepository.js';

describe('InMemoryPreferencesRepository', () => {
    let repository: InMemoryPreferencesRepository;

    beforeEach(() => {
        repository = new InMemoryPreferencesRepository();
    });

    it('saves and reads back a client\'s preferences', async () => {
        await repository.save('user-1', { theme: 'dark' });
        expect(await repository.get('user-1')).to.deep.equal({ theme: 'dark' });
    });

    it('returns undefined for an unknown client', async () => {
        expect(await repository.get('missing')).to.equal(undefined);
    });

    it('deletes a client and reports whether something was removed', async () => {
        await repository.save('user-1', { theme: 'dark' });
        expect(await repository.delete('user-1')).to.equal(true);
        expect(await repository.delete('user-1')).to.equal(false);
    });

    it('returns copies, so callers cannot change stored state', async () => {
        await repository.save('user-1', { theme: 'dark' });
        const first = await repository.get('user-1');
        first!.theme = 'light';
        expect(await repository.get('user-1')).to.deep.equal({ theme: 'dark' });
    });
});
