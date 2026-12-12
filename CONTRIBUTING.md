# Contributing

How code and documentation are written here. It is the same for people and AI assistants. A rule that matters to one folder only is in that folder's `README.md`.

## Code

- **No comments.** Names and small functions explain the code. The only exceptions are the `# syntax=` line in the `Dockerfile` and the version labels next to pinned actions in the workflows.
- **No default values for settings in code.** Every setting comes from the environment, and a missing one stops the service at startup.
- **Startup only wires things together.** Each job gets its own named function or file.
- **One type for one thing.** What the API exchanges is typed in `contracts/` and used everywhere.
- **Simplest thing that works.** Add a layer, a library or a tool when there is a real need.
- **Forward only.** A problem in production is fixed with a new pull request. No rollbacks and no feature flags.
- **No secrets in git.** `.env` stays on your machine.

TypeScript uses ES modules, so relative imports end in `.js`.

## Implementation

How we implement code. No rules yet.

## Common changes

These touch several folders.

**Add a setting**
1. Read and check it in `src/config.ts`.
2. Add it to `.env.example` with a value that works for development.
3. If it is not secret, add it to `deploy/config.env`.
4. Add it to the smoke test in `.github/workflows/ci.yml` and to `tests/unit/config.test.ts`.

**Change what the API exchanges**
1. Edit `contracts/src/index.ts`.
2. Raise the version in `contracts/package.json` in the same pull request; CI refuses it otherwise. Merging publishes it.

**Change the database:** read [`migrations/`](migrations/README.md) first, then add a migration and change the SQL in `src/repository/`.

**Add or change a route:** see [`src/controllers/`](src/controllers/README.md).

## Before a pull request

- `npm test` passes. It needs no database.
- For database changes, `npm run test:db` passes too. It needs `TEST_DATABASE_URL`, pointing at a Postgres server whose user may create databases.
- Every document and skill that your change affects is updated.
- The pull request goes to `main`, and every merge to `main` goes to production.

## Documentation

- **All documentation and skills stay up to date.** A change that makes any of them wrong fixes them in the same pull request, however far from the code they are.
- Each `README.md` describes its own folder and leads one level down, so a reader goes from the root to the code step by step. It may point to a neighbouring file, but does not describe it.
- Say where something is and why. The code says how.
- Do not write down what a file already shows (settings, versions) or the current state of something. Point to the file or give the command.
