import express from 'express';
import { expect } from 'chai';
import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { HttpServer } from '../../src/httpServer.js';

describe('HttpServer', () => {
    let originalLog: typeof console.log;

    beforeEach(() => {
        originalLog = console.log;
        console.log = () => {};
    });

    afterEach(() => {
        console.log = originalLog;
    });

    it('listens and closes', async () => {
        const app = express();
        const config = { port: 0 };
        const server = new HttpServer(app, config);

        await server.start();
        await server.stop();
    });

    it('fails to start when the port is taken', async () => {
        const holder = createServer();
        await new Promise<void>((resolve) => holder.listen(0, resolve));
        const { port } = holder.address() as AddressInfo;
        const app = express();
        const config = { port };
        const server = new HttpServer(app, config);

        const failure = await server.start().catch((error: unknown) => error);

        await new Promise<void>((resolve) => holder.close(() => resolve()));
        expect(failure).to.be.instanceOf(Error);
    });
});
