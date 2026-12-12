# @textyly/crossly-client-preferences-contracts

The TypeScript types of what the Crossly Preferences API exchanges, so that the service and its clients agree on them. Apache-2.0.

## Use

```bash
npm install @textyly/crossly-client-preferences-contracts
```

```ts
import type { ClientPreferences, Theme } from '@textyly/crossly-client-preferences-contracts';
```

The package is only types. It adds nothing at runtime.

## Change

1. Edit `src/index.ts`.
2. Raise the version in `package.json` in the same pull request.

Merging publishes it. Do not publish by hand. Source and API: [crossly.client.preferences.service](https://github.com/textyly/crossly.client.preferences.service).

## Rules for this folder

- Only what a client needs: no identifiers the service already knows, and one type per thing.
- No runtime code and no dependencies.
