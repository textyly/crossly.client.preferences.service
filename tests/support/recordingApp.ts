import express from 'express';
import type { Express } from 'express';

export function createRecordingApp(calls: string[]): Express {
    const app = express();
    const listen = app.listen.bind(app);

    app.listen = ((port: number) => {
        const server = listen(port);
        server.once('listening', () => calls.push('listen'));
        server.once('close', () => calls.push('close'));
        return server;
    }) as Express['listen'];

    return app;
}
