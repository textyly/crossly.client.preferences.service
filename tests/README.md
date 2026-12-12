# Tests

Mocha and chai.

| Kind | Folder | What it covers | Needs | Command |
|---|---|---|---|---|
| Unit | `unit/` | one class or function at a time, that the setting names agree across the files that list them, and that the links in the documentation work | nothing | `npm run test:unit` |
| Integration | `integration/` | the HTTP API, with stand-ins for the database and for Auth | nothing | `npm run test:integration` |
| Database | `db/` | the migration runner and the SQL, against a real Postgres | Docker running | `npm run test:db` |
| Smoke | in [`../.github/workflows/`](../.github/workflows/README.md) | the built image, started and called | GitHub | runs on every pull request |

To compile everything without running it, see "Build it first" in [`../README.md`](../README.md).

`support/` holds the stand-ins and helpers the tests share. `npm test` runs the unit and integration tests.

## Database tests

`npm run test:db` starts the `test-database` from [`../compose.yaml`](../compose.yaml) and reads its address from `.env.test`. The database keeps nothing: every test creates its own and drops it afterwards.

To use another Postgres server, set `TEST_DATABASE_URL`. Its user must be allowed to create databases. A value in your shell wins over `.env.test`.

## Debugging in VS Code

Choose one in **Run and Debug** and press **F5**. Each installs the packages and compiles first, and there is no time limit while you stop at breakpoints.

| Configuration | Runs | Starts the test database |
|---|---|---|
| Debug Unit Tests | `unit/` | no |
| Debug Integration Tests | `integration/` | no |
| Debug Database Tests | `db/` | yes |
| Debug All Tests | all of them | yes |
| Debug Current Test File | the test file that is open | yes |

To run a single test, change its `it(` to `it.only(` while you work.

Some Auth tests check a time limit of their own, set in `unit/consts.ts`. Raise it for a moment if you stop inside one.

## Rules for this folder

- A test never depends on what another test left behind.
