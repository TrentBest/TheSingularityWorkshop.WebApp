![The Singularity Workshop animated moniker](https://raw.githubusercontent.com/TrentBest/TheSingularityWorkshop.Renderer/development/docs/assets/moniker.svg)

# The Singularity Workshop WebApp

[![WebApp Pages](https://img.shields.io/website?url=https%3A%2F%2Ftrentbest.github.io%2FTheSingularityWorkshop.WebApp%2F&label=Pages&style=flat-square)](https://trentbest.github.io/TheSingularityWorkshop.WebApp/)
[![Pages workflow](https://img.shields.io/github/actions/workflow/status/TrentBest/TheSingularityWorkshop.WebApp/pages.yml?branch=development&style=flat-square&label=Pages%20build)](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/workflows/pages.yml)

**WebApp is AnyApp for the web**: the Workshop host for browser input, HTTP boundaries, web adapters, server lifecycle, and presentation of observable Experience results.

[![Sith Policy](assets/sith-policy.svg)](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/workflows/sith-policy.yml)

## Branch policy

This repository follows the two-branch Sith policy:

- **`development`** is the active integration branch for source, dependencies, builds, tests, and documentation.
- **`master`** is the release-aligned branch and preserves the last published/released state.

Keep routine changes on `development`. Promotion to `master`, package publication, releases, and deployments are separate governed actions; a passing build does not authorize them.

## One host role, multiple manifestations

WebApp is a browser-facing host manifestation, not a client that forwards every interaction to the desktop executable. It is not a second composition engine or Experience execution authority.

```mermaid
flowchart LR
  U[Browser input] --> W[WebApp: web host]
  W --> M[Experiences: canonical manifest]
  M --> R[MicroBundleRepository: verified artifacts]
  R --> C[FSM_COS: composition]
  C --> X[RuntimeAssembly]
  X --> E[Canonical execution owner]
  E --> O[Observable state / result]
  O --> W
  P[WebPage or other web consumer] -. consumes .-> W
```

The boundaries are deliberate:
- Experiences owns Experience identity, manifests, and authored content.
- MicroBundleRepository owns immutable artifact identity, retrieval, and hash-verified bytes.
- FSM_COS composes MicroBundles into a `RuntimeAssembly`; its optional registry retains compositions and selected-runtime metadata, not execution.
- A canonical execution owner must advance the composed Experience and own lifecycle; that typed `RuntimeAssembly` integration is not yet established for WebApp.
- WebApp owns the browser/server manifestation and renders state returned by the execution layer.

The desktop AnyApp and WebApp are sibling host manifestations. WebApp must not depend on the desktop WPF executable as a portable runtime library.

## Current implementation

The .NET 10 ASP.NET Core Razor Components host has real-host HTTP integration coverage for health, Development/Testing-only echo and cookie probes, Production route isolation, and deterministic FSM_REST transport behavior.

The local Moniker composition and host-owned landing simulation remain transitional and separate. The simulation still owns page/actor FSMs and a private heartbeat; it is not proof that the FSM_COS `RuntimeAssembly` is the Experience being advanced.

The shared ecosystem now has an Experiences schema-v1 manifest and a MicroBundleRepository portable artifact/materialization path. Package-consumer availability, trusted-publisher admission for in-process assembly materialization, and the canonical execution-owner integration remain open. SHA-256 verifies integrity; it is not a code sandbox.

## Pages

The current Pages destination is a static architecture portal, not the live ASP.NET host or a running Experience. On Windows desktop browsers, it offers an optional AnyApp handoff only after AnyApp's published download/build metadata passes exact-source and checksum checks; mobile/tablet and non-Windows desktop clients receive no invitation. The invitation is dismissible and never gates the browser experience. AnyApp owns the actual executable download. A successful workflow deployment still does not prove the public route was browser-smoke-tested.

## Documentation

[Documentation Index](docs/DOCUMENTATION_INDEX.md) · [Architecture](docs/ARCHITECTURE.md) · [Implementation Notes](docs/IMPLEMENTATION_NOTES.md) · [Execution Boundary Audit](docs/EXPERIENCE_EXECUTION_BOUNDARY_AUDIT.md) · [Readiness](docs/WEBAPP_READINESS.md) · [Security Model](docs/SECURITY_MODEL.md) · [Roadmap](docs/ROADMAP.md)

## Development

Requires .NET 10.

    dotnet restore
    dotnet build --configuration Release
    dotnet test tests/TheSingularityWorkshop.WebApp.Tests/TheSingularityWorkshop.WebApp.Tests.csproj --configuration Release
    dotnet run

## Design principle

> **Edify, don't mystify.** Show the real architecture in action; don't substitute a static imitation or a second runtime.

---

<p align="center">
  <a href="https://github.com/TrentBest/TheSingularityWorkshop" aria-label="The Singularity Workshop living avatar">
    <img src="https://raw.githubusercontent.com/TrentBest/WebPage/development/TheSingularityWorkshop/wwwroot/Images/TheSingularityWorkshopLivingAvatar.svg" alt="The Singularity Workshop living avatar — a digital vortex converging on its central eye" width="112" />
  </a><br />
  <strong>The Singularity Workshop</strong><br />
  <em>If a picture is worth a thousand words, what is a living picture worth?</em><br />
  <a href="https://github.com/TrentBest">GitHub</a> · <a href="https://www.patreon.com/TheSingularityWorkshop">Support the Workshop</a>
</p>
