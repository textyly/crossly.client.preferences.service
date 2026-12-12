export const temporaryFolderPrefix = 'migrations-';

export const removeFolder = { recursive: true, force: true };

export const unreachableDatabaseUrl = 'postgres://nobody@localhost:1/missing';

export const checkViolation = '23514';

export const databaseTimeouts = { connectTimeoutMs: 5000, queryTimeoutMs: 10000 };
