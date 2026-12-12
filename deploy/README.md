# Deployment

Kubernetes manifests, built with kustomize. They name no cluster, domain or secret value, so anyone can use them.

| File | What it is |
|---|---|
| `kustomization.yaml` | lists the manifests, sets the namespace and the image, and turns `config.env` into a ConfigMap |
| `deployment.yaml` | the service and its health checks |
| `service.yaml` | its address inside the cluster |
| `ingress.yaml` | routes `/api/v1/preferences` from outside, on the host `crossly.localhost` |
| `config.env` | the production settings that are not secret; the smoke test in CI uses it too |

## What the cluster must provide

- The namespace.
- A Postgres server for this service.
- The Auth service, at the address in `config.env`.
- A Secret named `crossly-preferences` with the key `DATABASE_URL`:

```
kubectl -n crossly create secret generic crossly-preferences --from-literal=DATABASE_URL=postgres://USER:PASSWORD@HOST:5432/DATABASE
```

- Kubernetes 1.30 or newer.

## How it gets deployed

On every merge to `main`, CI publishes this folder next to the image, as `ghcr.io/textyly/crossly-preferences-manifests:main`, with the image tag of that merge. A cluster follows that artifact.

To apply it by hand, first set `newTag` in `kustomization.yaml` to a published image, then:

```
kubectl apply -k deploy
```

The tag in the repository is only a placeholder that CI replaces. To use another host name, patch the Ingress.

## Rules for this folder

- Never add a secret value, or the name of a real cluster or domain.
- A new setting that is not secret goes into `config.env`; see [`../CONTRIBUTING.md`](../CONTRIBUTING.md).
- On a change to `config.env` the ConfigMap gets a new name, so the instances restart by themselves. A changed Secret needs a restart.
- The short pause before shutdown in `deployment.yaml` lets an instance keep answering while traffic is moved away from it.
