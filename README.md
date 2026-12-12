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
