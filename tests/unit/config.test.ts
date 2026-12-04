import { expect } from 'chai';
import { loadConfig } from '../../src/config.js';

describe('loadConfig', () => {
    it('uses development defaults when nothing is set', () => {
        expect(loadConfig({})).to.deep.equal({
            port: 5002,
            databaseUrl: 'postgres://preferences:preferences@127.0.0.1:5432/preferences',
            authUrl: 'http://localhost:5001',
        });
    });

    it('reads the port, the database address and the Auth address from the environment', () => {
        const config = loadConfig({
            PORT: '8080',
            DATABASE_URL: 'postgres://app:pw@db:5432/preferences',
            AUTH_URL: 'http://auth:8080',
        });
        expect(config).to.deep.equal({
            port: 8080,
            databaseUrl: 'postgres://app:pw@db:5432/preferences',
            authUrl: 'http://auth:8080',
        });
    });

    it('refuses to start in production without the Auth address and the database address', () => {
        expect(() => loadConfig({ NODE_ENV: 'production' }))
            .to.throw('Missing required environment variables: AUTH_URL, DATABASE_URL');
    });

    it('names only what is missing in production', () => {
        expect(() => loadConfig({ NODE_ENV: 'production', DATABASE_URL: 'postgres://db/preferences' }))
            .to.throw('Missing required environment variables: AUTH_URL');
    });

    it('rejects a port that is not a valid number', () => {
        expect(() => loadConfig({ PORT: 'abc' })).to.throw('PORT must be a whole number');
        expect(() => loadConfig({ PORT: '70000' })).to.throw('PORT must be a whole number');
    });
});
