import { once } from 'node:events';
import type { Express } from 'express';
import type { Server } from 'node:http';
import type { IHttpServer, ServerConfig } from './types.js';

export class HttpServer implements IHttpServer {
    private server?: Server;

    public constructor(
        private readonly app: Express,
        private readonly config: ServerConfig,
    ) { }

    public async start(): Promise<void> {
        console.log(`starting http server...`);

        this.server = this.app.listen(this.config.port);
        await once(this.server, 'listening');

        console.log(`listening on port ${this.config.port}`);
    }

    public async stop(): Promise<void> {
        console.log(`stopping http server...`);

        if (!this.server) {
            console.warn(`http server is not running and cannot be stopped`);
            return;
        }

        this.server.close();
        await once(this.server, 'close');
    }
}
