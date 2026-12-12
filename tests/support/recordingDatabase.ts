import type { IDatabase } from '../../src/db/types.js';

export class RecordingDatabase implements IDatabase {
    public readonly disconnected: Promise<void>;
    private resolveDisconnected: () => void = () => {};

    public constructor(private readonly calls: string[]) {
        this.disconnected = new Promise(this.keepResolver.bind(this));
    }

    public async connect(): Promise<void> {
        this.calls.push('connect');
    }

    public async runMigrations(): Promise<void> {
        this.calls.push('runMigrations');
    }

    public async disconnect(): Promise<void> {
        this.calls.push('disconnect');
        this.resolveDisconnected();
    }

    private keepResolver(resolve: () => void): void {
        this.resolveDisconnected = resolve;
    }
}
