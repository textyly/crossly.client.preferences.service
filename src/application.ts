import { once } from 'node:events';
import type { Express } from 'express';
import type { Server } from 'node:http';
import type { ServerConfig } from './types.js';
import type { IDatabase } from './db/types.js';

export class Application {
    private httpServer?: Server;

    public constructor(
        private readonly database: IDatabase,
        private readonly server: Express,
        private readonly config: ServerConfig,
    ) {}

    public async start(): Promise<void> {
        await this.database.connect();
        await this.database.runMigrations();
        await this.listen();

        process.once('SIGTERM', this.stop.bind(this));
    }

    private async stop(): Promise<void> {
        console.log('shutting down...');

        await this.close();
        await this.database.disconnect();
    }

    private async listen(): Promise<void> {
        console.log(`starting http server...`);

        this.httpServer = this.server.listen(this.config.port);
        await once(this.httpServer, 'listening');

        console.log(`listening on port ${this.config.port}`);
    }

    private async close(): Promise<void> {
        console.log(`stopping http server...`);

        if (!this.httpServer) {
            console.warn(`http server is not running and cannot be stopped`);
            return;
        }

        this.httpServer.close();
        await once(this.httpServer, 'close');
    }
}
