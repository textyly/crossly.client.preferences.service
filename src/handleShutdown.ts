import type { Server } from 'node:http';
import type { Pool } from 'pg';

export function handleShutdown(server: Server, dbPool: Pool): void {
    process.once('SIGTERM', () => {
        console.log('shutting down...');
        server.close(() => {
            console.log('closing db pool...');
            void dbPool.end();
        });
    });
}
