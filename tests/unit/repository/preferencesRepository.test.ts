import { expect } from 'chai';
import { darkTheme } from '../../consts.js';
import { PreferencesRepositoryMock } from '../../mocks/preferencesRepositoryMock.js';

describe('PreferencesRepositoryMock', () => {
    let repository: PreferencesRepositoryMock;

    beforeEach(() => {
        repository = new PreferencesRepositoryMock();
    });

    it('saves and reads back a client\'s preferences', async () => {
        await repository.save('user-1', darkTheme);
        const found = await repository.get('user-1');

        expect(found).to.deep.equal(darkTheme);
    });

    it('returns undefined for an unknown client', async () => {
        const found = await repository.get('missing');

        expect(found).to.equal(undefined);
    });

    it('deletes a client and reports whether something was removed', async () => {
        await repository.save('user-1', darkTheme);
        const first = await repository.delete('user-1');
        const second = await repository.delete('user-1');

        expect(first).to.equal(true);
        expect(second).to.equal(false);
    });

    it('returns copies, so callers cannot change stored state', async () => {
        await repository.save('user-1', darkTheme);
        const first = await repository.get('user-1');
        first!.theme = 'light';
        const found = await repository.get('user-1');

        expect(found).to.deep.equal(darkTheme);
    });
});
