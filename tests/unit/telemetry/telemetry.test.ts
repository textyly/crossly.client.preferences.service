import { expect } from 'chai';
import { promisify } from 'node:util';
import * as consts from './consts.js';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { CollectorMock } from '../../mocks/collectorMock.js';
import type { ReceivedLog, ReceivedMetric, ReceivedSpan } from '../../mocks/types.js';

const run = promisify(execFile);

describe('telemetry', () => {
    it('names a request by its route and gives its log line the same trace ID', async () => {
        const collector = new CollectorMock();
        const url = await collector.start();

        await runTracedApp(url);
        await collector.stop();

        const incoming = collector.spans.filter(isIncoming);
        const line = collector.logs.find(isHandlingLine);
        const names = incoming.map(nameOf);
        expect(names).to.deep.equal([`GET ${consts.tracedRoute}`]);
        expect(line?.traceId).to.equal(incoming[0].traceId);
        const measured = collector.metrics.map(nameOf);
        expect(measured).to.include(consts.runtimeMetric);
    });

    it('lets the service stop cleanly when no collector answers', async () => {
        await runTracedApp(consts.unreachableCollectorUrl);
    });
});

async function runTracedApp(collectorUrl: string): Promise<void> {
    const startUrl = new URL('../../../src/telemetry/start.js', import.meta.url);
    const appUrl = new URL('./tracedApp.js', import.meta.url);
    const appPath = fileURLToPath(appUrl);
    const env: NodeJS.ProcessEnv = {
        ...process.env,
        OTEL_EXPORTER_OTLP_ENDPOINT: collectorUrl,
        OTEL_EXPORTER_OTLP_PROTOCOL: 'http/json',
        OTEL_EXPORTER_OTLP_TIMEOUT: `${consts.sendTimeoutMs}`,
    };
    delete env.OTEL_SDK_DISABLED;

    const args = ['--import', startUrl.href, appPath];
    const options = { env, timeout: consts.tracedAppLimitMs };
    await run(process.execPath, args, options);
}

function isIncoming(span: ReceivedSpan): boolean {
    return span.kind === consts.incomingSpanKind;
}

function nameOf(recorded: ReceivedSpan | ReceivedMetric): string {
    return recorded.name;
}

function isHandlingLine(log: ReceivedLog): boolean {
    return log.body.stringValue === consts.handlingLine;
}
