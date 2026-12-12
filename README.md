# Crossly Preferences

Stores the UI preferences of each Crossly user, and serves them over HTTP. It is one of the Crossly services.

It keeps them in its own Postgres database. It does not sign users in: it asks the Crossly Auth service who a request belongs to.

## Run it

You need Node 26 and a Postgres database. This starts one in Docker:

```
docker run -d --name crossly-preferences-db -p 5432:5432 -e POSTGRES_USER=preferences -e POSTGRES_PASSWORD=preferences -e POSTGRES_DB=preferences postgres:19-alpine
```

Then copy `.env.example` to `.env` and start the service:

```
cp .env.example .env
npm start
```

`http://localhost:5002/health` answers when it is up. Reading or saving preferences also needs the Auth service; without it those requests are refused.

## Settings

Everything that can be configured comes from environment variables. Change the values here:

| Values for | Where |
|---|---|
| your machine | `.env`, copied from [`.env.example`](.env.example) |
| production | [`deploy/config.env`](deploy/config.env), plus a Secret for what is private ([`deploy/`](deploy/README.md)) |

CI starts the service with the production values, so it needs no values of its own for a new setting. How settings are read, and every place that supplies them, is in [`src/config/`](src/config/README.md). To add one, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Where to look

| Folder | What is there |
|---|---|
| [`src/`](src/README.md) | the service's code and its API |
| [`tests/`](tests/README.md) | the tests |
| [`migrations/`](migrations/README.md) | the database schema |
| [`contracts/`](contracts/README.md) | the types that clients of the API use |
| [`deploy/`](deploy/README.md) | how it is deployed to Kubernetes |
| [`.github/workflows/`](.github/workflows/README.md) | what CI checks and publishes |

To change something, read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[Apache-2.0](LICENSE)
