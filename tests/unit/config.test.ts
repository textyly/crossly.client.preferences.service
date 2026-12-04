import { expect } from 'chai';
import { loadConfig } from '../../src/config.js';

describe('loadConfig', () => {
    it('uses development defaults when nothing is set', () => {
        expect(loadConfig({})).to.deep.equal({
            port: 5002,
            mongoUri: 'mongodb://127.0.0.1:27017',
            mongoDb: 'CrosslyDb',
            authUrl: 'http://localhost:5001',
        });
    });

    it('reads the port, the Mongo address and database, and the Auth address from the environment', () => {
        const config = loadConfig({
            PORT: '8080',
            MONGO_URI: 'mongodb://db:27017',
            MONGO_DB: 'preferences',
            AUTH_URL: 'http://auth:8080',
        });
        expect(config).to.deep.equal({
            port: 8080,
            mongoUri: 'mongodb://db:27017',
            mongoDb: 'preferences',
            authUrl: 'http://auth:8080',
        });
    });

    it('does not require the database name in production', () => {
        const config = loadConfig({ NODE_ENV: 'production', MONGO_URI: 'mongodb://db:27017', AUTH_URL: 'http://auth:8080' });
        expect(config.mongoDb).to.equal('CrosslyDb');
    });

    it('refuses to start in production without the Auth address and the Mongo address', () => {
        expect(() => loadConfig({ NODE_ENV: 'production' }))
            .to.throw('Missing required environment variables: AUTH_URL, MONGO_URI');
    });

    it('names only what is missing in production', () => {
        expect(() => loadConfig({ NODE_ENV: 'production', MONGO_URI: 'mongodb://db:27017' }))
            .to.throw('Missing required environment variables: AUTH_URL');
    });

    it('starts in production when everything is set', () => {
        const config = loadConfig({ NODE_ENV: 'production', MONGO_URI: 'mongodb://db:27017', AUTH_URL: 'http://auth:8080' });
        expect(config.authUrl).to.equal('http://auth:8080');
    });

    it('rejects a port that is not a valid number', () => {
        expect(() => loadConfig({ PORT: 'abc' })).to.throw('PORT must be a whole number');
        expect(() => loadConfig({ PORT: '70000' })).to.throw('PORT must be a whole number');
    });
});
