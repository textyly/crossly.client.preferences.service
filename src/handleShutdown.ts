import type { Server } from 'node:http';
import type { IDatabase } from './db/types.js';

export function handleShutdown(server: Server, database: IDatabase): void {
    process.once('SIGTERM', () => {
        console.log('shutting down...');
        server.close(() => {
            void database.stop();
        });
    });
}
