import { expect } from 'chai';
import type { Config } from '../../src/config/types.js';
import { logConfig } from '../../src/config/logConfig.js';

function logged(databaseUrl: string): string {
    const config: Config = {
        port: 8080,
        databaseUrl,
        databaseConnectTimeoutMs: 5000,
        databaseQueryTimeoutMs: 5000,
        authUrl: 'http://auth:8080',
        authTimeoutMs: 2000,
    };
    const lines: string[] = [];
    const originalLog = console.log;
    console.log = (line: string) => lines.push(line);
    try {
        logConfig(config);
    } finally {
        console.log = originalLog;
    }
    return lines.join('\n');
}

describe('logConfig', () => {
    it('prints the settings without the database password', () => {
        const line = logged('postgres://app:topsecret@db:5432/preferences?password=othersecret');

        expect(line).to.include('postgres://app:***@db:5432/preferences');
        expect(line).to.include('"port":8080');
        expect(line).not.to.include('secret');
    });

    it('hides the whole address when it cannot be read', () => {
        const line = logged('host=db password=topsecret');

        expect(line).to.include('"databaseUrl":"***"');
        expect(line).not.to.include('secret');
    });
});
