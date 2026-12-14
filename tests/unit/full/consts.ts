import { StorageUnavailable } from '../../../src/errors/storageUnavailable.js';

export const preferencesPath = '/api/v1/preferences';

export const cookies = {
    userOne: 'crossly_session=session-of-user-1',
    userTwo: 'crossly_session=session-of-user-2',
    unknown: 'crossly_session=not-a-session',
    authDown: 'crossly_session=auth-down',
};

export const unknownTheme = { theme: 'purple' };

export const emptyBody = {};

export const storageDown = new Error('storage down');

export const databaseGone = new StorageUnavailable(storageDown);
