# Tests

Mocha and chai. The tests are compiled first, and every command below does that for you.

| Folder | What it covers | Needs |
|---|---|---|
| `unit/` | one class or function at a time, that the setting names agree across the files that list them, and that the links in the documentation work | nothing |
| `integration/` | the HTTP API, with stand-ins for the database and for Auth | nothing |
| `db/` | the migration runner and the SQL, against a real Postgres | a Postgres server |
| `support/` | the stand-ins and helpers the tests share | |

```
npm test
npm run test:unit
npm run test:integration
npm run test:db
```

`npm test` runs `unit/` and `integration/`.

## Database tests

Start a throwaway Postgres:

```
docker run -d --rm --name crossly-preferences-test-db -p 5433:5432 -e POSTGRES_PASSWORD=test postgres:19-alpine
```

Then point the tests at it. In PowerShell:

```
$env:TEST_DATABASE_URL='postgres://postgres:test@localhost:5433/postgres'; npm run test:db
```

In bash:

```
TEST_DATABASE_URL=postgres://postgres:test@localhost:5433/postgres npm run test:db
```

Every test creates its own database and drops it afterwards, so the user in the URL must be allowed to create databases.

## Debugging

VS Code has launch configurations for the current test file and for all tests. "All tests" includes `db/`, so it needs `TEST_DATABASE_URL` too.

## Rules for this folder

- A test never depends on what another test left behind.
- The built image is not tested here: the smoke test in [`../.github/workflows/`](../.github/workflows/README.md) starts it and calls it.
