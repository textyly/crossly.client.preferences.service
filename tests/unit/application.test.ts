import { expect } from 'chai';
import { Application } from '../../src/application.js';
import { RecordingServer } from '../support/recordingServer.js';
import { RecordingDatabase } from '../support/recordingDatabase.js';

describe('Application', () => {
    it('starts the database before the server, and stops it after the server', async () => {
        const calls: string[] = [];
        const database = new RecordingDatabase(calls);
        const server = new RecordingServer(calls);
        const application = new Application(database, server);

        const originalLog = console.log;
        console.log = () => {};
        try {
            await application.start();
            process.emit('SIGTERM');
            await database.disconnected;
        } finally {
            console.log = originalLog;
        }

        const expected = ['connect', 'runMigrations', 'listen', 'close', 'disconnect'];
        expect(calls).to.deep.equal(expected);
    });
});
