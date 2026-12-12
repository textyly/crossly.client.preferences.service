import type { Pool } from 'pg';
import type { Server } from 'node:http';

export function handleShutdown(server: Server, dbPool: Pool): void {
    process.once('SIGTERM', () => {
        console.log('shutting down...');
        server.close(() => {
            console.log('closing db pool...');
            void dbPool.end();
        });
    });
}
