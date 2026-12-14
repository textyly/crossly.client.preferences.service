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

## Telemetry

The service can send traces, metrics and logs with [OpenTelemetry](../src/telemetry/README.md). It is **off** until you turn it on, so you need nothing for it.

**If you have an OpenTelemetry collector, change two settings:**

| Setting | Value |
|---|---|
| `OTEL_SDK_DISABLED` | `false` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | your collector's address for OTLP over **HTTP**, usually port 4318 |

You do not need to edit this folder. Patch the ConfigMap from your own `kustomization.yaml`:

```yaml
resources:
  - https://github.com/textyly/crossly.client.preferences.service//deploy?ref=main

patches:
  - target:
      kind: ConfigMap
      name: crossly-preferences
    patch: |-
      - op: replace
        path: /data/OTEL_SDK_DISABLED
        value: "false"
      - op: add
        path: /data/OTEL_EXPORTER_OTLP_ENDPOINT
        value: http://otel-collector.monitoring:4318
```

With Flux, put the same `patches` into your `Kustomization`.

Two things your cluster may also need:

- If it restricts outgoing traffic, allow this service to reach the collector.
- If the collector asks for a key, add `OTEL_EXPORTER_OTLP_HEADERS` to the Secret `crossly-preferences`, never to the ConfigMap.

Without Kubernetes, pass the same settings to the container, after the ones from `config.env`:

```
docker run --env-file deploy/config.env -e OTEL_SDK_DISABLED=false -e OTEL_EXPORTER_OTLP_ENDPOINT=http://HOST:4318 ...
```

When the collector cannot be reached, the service keeps working, and each failed send is logged as an error.

## How it gets deployed

On every merge to `main`, CI publishes this folder next to the image, as `ghcr.io/textyly/crossly-preferences-manifests:main`, with the image tag of that merge. A cluster follows that artifact.

To apply it by hand:

```
kubectl apply -k deploy
```

In the repository the image tag is `main`, the newest merge. CI writes the exact tag of each merge into what it publishes. To use another host name, patch the Ingress.

## Rules for this folder

- Never add a secret value, or the name of a real cluster or domain.
- A new setting that is not secret goes into `config.env`; see [`../CONTRIBUTING.md`](../CONTRIBUTING.md).
- On a change to `config.env` the ConfigMap gets a new name, so the instances restart by themselves. A changed Secret needs a restart.
- The short pause before shutdown in `deployment.yaml` lets an instance keep answering while traffic is moved away from it.
