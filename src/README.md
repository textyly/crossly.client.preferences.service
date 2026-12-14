# The service's code

## How a request travels

```
telemetry/        starts first, and records what the rest does
main.ts           reads the settings, connects the database, starts the server and shuts it down
createApp.ts      puts the pieces together into the HTTP application
  auth/           asks the Auth service whose session this is
  controllers/    HTTP: which route does what
  validation/     rejects a body that is not valid
  managers/       the decisions, such as what gets stored
  repository/     the SQL
errors/           turns an unexpected failure into a clean response
```

The routes and their responses are in [`controllers/`](controllers/README.md).

## Around the request path

| File | What it is for |
|---|---|
| [`config/`](config/README.md) | the settings: what reads them and where they come from |
| [`telemetry/`](telemetry/README.md) | traces, metrics and logs: what is recorded and where it is sent |
| `db/` | the Postgres database: connects, applies the migrations before the server listens, and runs the queries |

## Rules for this folder

- `createApp` builds the application without starting it or touching a database, so tests can run it with mocks.
- A layer talks to the next one through an interface, declared in its `types.ts`.
- SQL lives only in `repository/`, `db/` and `migrations/`.
