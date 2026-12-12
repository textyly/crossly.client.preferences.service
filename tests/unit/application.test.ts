import express from 'express';
import { expect } from 'chai';
import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { Application } from '../../src/application.js';
import { createRecordingApp } from '../support/recordingApp.js';
import { RecordingDatabase } from '../support/recordingDatabase.js';

describe('Application', () => {
    let originalLog: typeof console.log;

    beforeEach(() => {
        originalLog = console.log;
        console.log = () => {};
    });

    afterEach(() => {
        console.log = originalLog;
    });

    it('starts the database before the server, and stops it after the server', async () => {
        const calls: string[] = [];
        const database = new RecordingDatabase(calls);
        const app = createRecordingApp(calls);
        const config = { port: 0 };
        const application = new Application(database, app, config);

        await application.start();
        process.emit('SIGTERM');
        await database.disconnected;

        const expected = ['connect', 'runMigrations', 'listen', 'close', 'disconnect'];
        expect(calls).to.deep.equal(expected);
    });

    it('fails to start when the port is taken', async () => {
        const holder = createServer();
        await new Promise<void>((resolve) => holder.listen(0, resolve));
        const { port } = holder.address() as AddressInfo;
        const calls: string[] = [];
        const database = new RecordingDatabase(calls);
        const app = express();
        const config = { port };
        const application = new Application(database, app, config);

        const failure = await application.start().catch((error: unknown) => error);

        await new Promise<void>((resolve) => holder.close(() => resolve()));
        expect(failure).to.be.instanceOf(Error);
    });
});
