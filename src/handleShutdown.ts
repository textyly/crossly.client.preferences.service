import type { Server } from 'node:http';
import type { Pool } from 'pg';

export function handleShutdown(server: Server, pool: Pool): void {
    process.once('SIGTERM', () => {
        console.log('shutting down');
        server.close(() => {
            void pool.end();
        });
    });
}
