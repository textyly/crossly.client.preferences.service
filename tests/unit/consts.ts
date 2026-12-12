import type { Config } from '../../src/config/types.js';

export const envExamplePath = '.env.example';

export const configEnvPath = 'deploy/config.env';

export const skippedFolders = new Set(['.git', 'node_modules', 'dist', 'dist-tests']);

export const markdownLink = /\]\(([^)\s]+)\)/g;

export const externalLink = /^([a-z]+:|#)/i;

export const sampleConfig: Config = {
    port: 8080,
    databaseUrl: 'postgres://app:pw@db:5432/preferences',
    databaseConnectTimeoutMs: 5000,
    databaseQueryTimeoutMs: 5000,
    authUrl: 'http://auth:8080',
    authTimeoutMs: 2000,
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
