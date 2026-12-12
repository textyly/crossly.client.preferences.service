import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';

export const darkTheme: ClientPreferences = { theme: 'dark' };

export const lightTheme: ClientPreferences = { theme: 'light' };

export const sessionPrefix = 'session-of-';

export const missingDatabaseUrl =
    'TEST_DATABASE_URL is not set. Point it at a Postgres server whose user may create databases, '
    + 'as .env.test does for npm run test:db';

export const testPoolTimeouts = { connectionTimeoutMillis: 5000, query_timeout: 10000 };
