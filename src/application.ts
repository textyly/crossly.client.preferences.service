import type { IHttpServer } from './types.js';
import type { IDatabase } from './db/types.js';

export class Application {
    public constructor(
        private readonly database: IDatabase,
        private readonly server: IHttpServer,
    ) {}

    public async start(): Promise<void> {
        await this.database.connect();
        await this.database.runMigrations();
        await this.server.start();

        process.once('SIGTERM', this.stop.bind(this));
    }

    private async stop(): Promise<void> {
        console.log('shutting down...');

        await this.server.stop();
        await this.database.disconnect();
    }
}
