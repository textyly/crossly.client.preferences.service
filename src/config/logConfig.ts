import type { Config } from './types.js';
import { hiddenSecret } from './consts.js';

export function logConfig(config: Config): void {
    const databaseUrl = hidePassword(config.databaseUrl);
    const printable = { ...config, databaseUrl };
    const line = JSON.stringify(printable);

    console.log(`config: ${line}`);
}

function hidePassword(address: string): string {
    if (!URL.canParse(address)) {
        return hiddenSecret;
    }

    const { protocol, username, host, pathname } = new URL(address);
    return `${protocol}//${username}:${hiddenSecret}@${host}${pathname}`;
}
