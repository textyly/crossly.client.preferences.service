import type { DbConfig } from '../db/types.js';
import type { AuthConfig } from '../auth/types.js';

export type Config = {
    port: number;
    db: DbConfig;
    auth: AuthConfig;
};

export type Environment = Record<string, string | undefined>;

export type Range = {
    min: number;
    max: number;
};
