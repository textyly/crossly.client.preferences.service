# Routes

Where each path is mounted is in [`../createApp.ts`](../createApp.ts); the controller only adds what comes after it.

## Preferences: `preferencesController.ts`

The body is `ClientPreferences` from the contracts.

| Request | Success | What it does |
|---|---|---|
| `GET /api/v1/preferences` | 200 | returns the saved preferences |
| `PUT /api/v1/preferences` | 200 | saves them and returns what was saved |
| `DELETE /api/v1/preferences` | 204 | removes them |

| Status | When |
|---|---|
| 400 | the body of a `PUT` is not valid |
| 401 | there is no session cookie, or the session is not valid |
| 404 | a `GET` when nothing has been saved |
| 503 | the Auth service cannot be asked, or the database cannot be used |
| 500 | something unexpected failed |

## Health: `healthController.ts`

These need no session, and the deployment does not route them from outside.

| Request | Answers | Used for |
|---|---|---|
| `GET /health` | 200 while the process runs | restarting a stuck process |
| `GET /ready` | 200, or 503 when the database cannot be reached | deciding whether to send traffic |

## Try the preferences locally

Every preferences route needs a session from the Auth service. Start [`crossly.client.auth.service`](https://github.com/textyly/crossly.client.auth.service) as its README says (it listens on port 5001), then in PowerShell:

```
Invoke-RestMethod -Method Post http://localhost:5001/api/v1/auth/guest -SessionVariable session
Invoke-RestMethod -Method Put http://localhost:5002/api/v1/preferences -WebSession $session -ContentType 'application/json' -Body '{"theme":"dark"}'
Invoke-RestMethod http://localhost:5002/api/v1/preferences -WebSession $session
```

## Rules for this folder

- `/health` must not depend on the database: a database outage would then restart every instance for nothing.
- A controller only translates between HTTP and the manager. Decisions belong in the manager.
