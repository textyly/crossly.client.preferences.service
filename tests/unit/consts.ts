import type { Config } from '../../src/config/types.js';
import { StorageUnavailable } from '../../src/errors/storageUnavailable.js';

export const temporaryFolderPrefix = 'migration-files-';

export const removeFolder = { recursive: true, force: true };

export const envExamplePath = '.env.example';

export const configEnvPath = 'deploy/config.env';

export const skippedFolders = new Set(['.git', 'node_modules', 'dist', 'dist-tests']);

export const markdownLink = /\]\(([^)\s]+)\)/g;

export const externalLink = /^([a-z]+:|#)/i;

export const sampleConfig: Config = {
    server: { port: 8080 },
    db: {
        url: 'postgres://app:pw@db:5432/preferences',
        connectTimeoutMs: 5000,
        queryTimeoutMs: 5000,
    },
    auth: {
        url: 'http://auth:8080',
        timeoutMs: 2000,
    },
};

export const sessionId = 'session-1';

export const answerTimeoutMs = 2000;

export const shortAnswerTimeoutMs = 50;

export const slowAnswerMs = 500;

export const unreachableAuthUrl = 'http://127.0.0.1:1';

export const jsonHeaders = { 'content-type': 'application/json' };

export const authAnswers = {
    unauthorized: { status: 401, body: '{}' },
    failed: { status: 500, body: '{}' },
    withoutClientId: { status: 200, body: '{}' },
};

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
