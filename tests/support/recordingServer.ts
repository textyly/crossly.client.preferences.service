import type { IHttpServer } from '../../src/types.js';

export class RecordingServer implements IHttpServer {
    public constructor(private readonly calls: string[]) {}

    public async start(): Promise<void> {
        this.calls.push('listen');
    }

    public async stop(): Promise<void> {
        this.calls.push('close');
    }
}
