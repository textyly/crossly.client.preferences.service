# The service's code

## How a request travels

```
main.ts           reads the settings, creates the parts and starts the application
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
| `db/` | connects to Postgres and applies the migrations before the server listens |
| `application.ts` | the order of start and stop: connects and migrates the database, then listens; when asked to stop, finishes the open requests before disconnecting |

## Rules for this folder

- `createApp` builds the application without starting it or touching a database, so tests can run it with stand-ins.
- A layer talks to the next one through an interface, declared in its `types.ts`.
- SQL lives only in `repository/`, `db/` and `migrations/`.
