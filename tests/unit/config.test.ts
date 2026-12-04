import { expect } from 'chai';
import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { loadConfig, settingNames } from '../../src/config.js';

const complete = {
    PORT: '8080',
    DATABASE_URL: 'postgres://app:pw@db:5432/preferences',
    AUTH_URL: 'http://auth:8080',
};

function namesIn(file: string): string[] {
    return Object.keys(parseEnv(readFileSync(file, 'utf8'))).sort();
}

describe('loadConfig', () => {
    it('reads every setting from the environment', () => {
        expect(loadConfig(complete)).to.deep.equal({
            port: 8080,
            databaseUrl: 'postgres://app:pw@db:5432/preferences',
            authUrl: 'http://auth:8080',
        });
    });

    it('refuses to start when nothing is set, naming every missing setting', () => {
        expect(() => loadConfig({})).to.throw('Missing environment variables: PORT, DATABASE_URL, AUTH_URL');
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
});

describe('setting names', () => {
    it('.env.example lists exactly the settings the code reads', () => {
        expect(namesIn('.env.example')).to.deep.equal([...settingNames].sort());
    });

    it('deploy/k8s/config.env only uses settings the code reads', () => {
        if (!existsSync('deploy/k8s/config.env')) {
            return;
        }
        expect(settingNames).to.include.members(namesIn('deploy/k8s/config.env'));
    });
});
