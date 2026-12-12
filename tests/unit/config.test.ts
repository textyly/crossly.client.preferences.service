import { expect } from 'chai';
import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { settingNames } from '../../src/config/types.js';
import { loadConfig } from '../../src/config/loadConfig.js';

const complete: Record<string, string | undefined> = parseEnv(readFileSync('.env.example', 'utf8'));

function namesIn(file: string): string[] {
    return Object.keys(parseEnv(readFileSync(file, 'utf8'))).sort();
}

describe('loadConfig', () => {
    it('reads every setting from the environment', () => {
        const env: typeof complete = { ...complete, DATABASE_QUERY_TIMEOUT_MS: '4000' };

        expect(loadConfig(env)).to.deep.equal({
            port: Number(env.PORT),
            databaseUrl: env.DATABASE_URL,
            databaseConnectTimeoutMs: Number(env.DATABASE_CONNECT_TIMEOUT_MS),
            databaseQueryTimeoutMs: 4000,
            authUrl: env.AUTH_URL,
            authTimeoutMs: Number(env.AUTH_TIMEOUT_MS),
        });
    });

    it('refuses to start when nothing is set, naming every missing setting', () => {
        expect(() => loadConfig({})).to.throw(`Missing environment variables: ${settingNames.join(', ')}.`);
    });

    it('names only what is missing', () => {
        expect(() => loadConfig({ ...complete, AUTH_URL: undefined })).to.throw('Missing environment variables: AUTH_URL.');
    });

    it('treats an empty value as missing', () => {
        expect(() => loadConfig({ ...complete, DATABASE_URL: '' })).to.throw('Missing environment variables: DATABASE_URL.');
    });

    it('rejects a port that is not a valid number', () => {
        expect(() => loadConfig({ ...complete, PORT: 'abc' })).to.throw('PORT must be a whole number');
        expect(() => loadConfig({ ...complete, PORT: '70000' })).to.throw('PORT must be a whole number');
    });

    it('rejects a timeout that is not a positive whole number', () => {
        expect(() => loadConfig({ ...complete, AUTH_TIMEOUT_MS: '0' })).to.throw('AUTH_TIMEOUT_MS must be a whole number');
        expect(() => loadConfig({ ...complete, DATABASE_QUERY_TIMEOUT_MS: '1.5' })).to.throw('DATABASE_QUERY_TIMEOUT_MS must be a whole number');
    });
});

describe('setting names', () => {
    it('.env.example lists exactly the settings the code reads', () => {
        expect(namesIn('.env.example')).to.deep.equal([...settingNames].sort());
    });

    it('deploy/config.env only uses settings the code reads', () => {
        if (!existsSync('deploy/config.env')) {
            return;
        }
        expect(settingNames).to.include.members(namesIn('deploy/config.env'));
    });
});
