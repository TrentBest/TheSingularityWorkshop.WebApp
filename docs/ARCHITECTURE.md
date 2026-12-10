# WebApp Architecture

## Purpose

**WebApp is AnyApp for the web.** It is the Workshop's browser-facing host manifestation: web input, inbound HTTP and browser boundaries, web-specific adapters, server lifecycle, and presentation of observable Experience results.

WebApp is an adapter, not a second application runtime, composition engine, or owner of Experience semantics. It must not require the desktop AnyApp executable or proxy every browser interaction through a desktop process.

## Intended boundary

```mermaid
flowchart LR
  U[Person / browser input] --> W[WebApp: web host]
  W --> M[Experiences: canonical manifest]
  M --> R[MicroBundleRepository: verified artifacts]
  R --> C[FSM_COS: composition]
  C --> X[RuntimeAssembly]
  X --> E[Canonical execution owner]
  E --> O[Observable state / result]
  O --> W
  P[WebPage or another web consumer] -. uses .-> W
```

The request/result boundary is the key contract. WebApp validates a browser request, resolves the declared Experience content through shared contracts, composes it, submits it to the canonical execution owner, and renders owner-reported state. Browser rendering may refresh on its own schedule; it must not become the semantic clock.

## Responsibilities

### WebApp owns

- ASP.NET Core hosting, server lifecycle, HTTP routes, request/response boundaries, and static content;
- browser-native input, interaction, navigation, and presentation;
- web-specific session/cookie/header/status behavior and adapters;
- safe, validated communication across documented protocol boundaries;
- observable status and results returned by canonical application/execution layers;
- deterministic local/test web-environment emulation, clearly labelled and isolated from Production.

### WebApp does not own

- canonical Experience identity, semantics, or content;
- MicroBundle artifact publication, storage, or immutable identity;
- FSM_COS composition or a replacement composition engine;
- canonical workflow/Experience execution or a private semantic heartbeat;
- arbitrary browser-supplied assembly loading, filesystem commands, or a remote shell;
- GUI/Renderer/Visualize domain semantics or their authoritative records.

## Shared contract boundaries

### Experiences

The Experiences development source publishes a schema-v1 host-independent Experience manifest. It carries Experience identity and version, one or more immutable artifact roots, and semantic capability requirements. Each artifact root uses a canonical hierarchical ontology identity, exact version, and SHA-256 digest. The historical JSON property name `bundleId` does not mean repository-local numeric storage ID.

WebApp should consume the canonical schema and validation semantics rather than inventing a second manifest or silently rewriting portable identities.

### MicroBundleRepository and MicroBundleDomain

MicroBundleRepository distinguishes:
- portable identity: ontology + exact version + SHA-256;
- repository-local artifact address: numeric storage ID + version + hash;
- the materialized MicroBundle's Domain-owned runtime ID.

Its artifact object copies bytes and verifies SHA-256. The portable REST catalog resolves a digest-pinned root and transitive dependency closure, verifies the repository binding and artifact, materializes each portable bundle, checks the resulting identity/Domain ID, validates dependency projection, and then publishes explicit platform-slot-to-Domain-ID bindings.

The inspected portable catalog/materializer path is conditionally compiled under `WORKSHOP_USE_REPOSITORY_SOURCES`. WebApp must verify that the required contracts are available in the package-consumer dependency graph before depending on them as a released integration.

FSM_COS `development` now exposes batch slot reservation through `PlatformMicroBundleSlotIndex.ResolveOrAssignMany`, which validates the entire ontology set before mutation and persists new assignments in one revision. Exact-head source-integration/public-package compatibility workflow [#48461398039](https://github.com/TrentBest/TheSingularityWorkshop.FSM_COS/actions/runs/48461398039) passed; publication was skipped. The Repository portable catalog still uses the single-item API, so adapter adoption and Repository-owned tests remain pending. Do not imply that the capability has already eliminated the current per-slot reservation caveat or that catalog-generation activation is transactional.

**Security:** the assembly materializer loads managed code in-process and is explicitly intended only for trusted publishers. Hash verification establishes byte integrity; it does not establish publisher authorization, code safety, or sandboxing. WebApp must not accept arbitrary browser-selected assembly bytes or represent a matching digest as a sandbox.

### FSM_COS

FSM_COS resolves MicroBundles, validates dependency closure, loads and arbitrates them, and returns a `RuntimeAssembly`. It is the composition boundary, not the execution loop.

The current `RuntimeExperienceHost` and `RuntimeExperienceRegistry` optionally retain multiple successful composition results and track a selected runtime ID. Their documented behavior is metadata only: registration/activation does not start or advance an application, and removal does not unload, stop, or dispose MicroBundles. A `RuntimeAssembly` is a composition handoff, not proof of a running Experience.

### Execution owner

The canonical execution owner must bind the selected Experience and its composed assembly to start, advancement, stop, status, failure propagation, cancellation, and resource lifetime. The inspected FSM_Execution development source did not expose a typed `RuntimeAssembly` adapter, and FSM_COS documentation says its direct adapter is not implemented. FSM_API process-group progression primitives do not alone constitute the complete host-neutral Experience lifecycle.

Therefore WebApp must not treat FSM_COS registry activation as execution, nor keep its own heartbeat as a substitute. Locate or implement the execution contract in the correct shared layer, then consume it.

## Relationship to AnyApp and WebPage

AnyApp describes the application-host role. Desktop AnyApp and WebApp are sibling host manifestations with different input/presentation adapters. WebApp must not reference a WPF `WinExe` as a portable runtime library.

WebPage is a consumer/proving ground for web experiences, not the architectural definition of WebApp. Avoid embedding WebPage-specific information architecture or showcase choreography into WebApp's core host contract.

## Current implementation state

The current development source proves:
- an ASP.NET Core Razor Components host using Interactive Server rendering;
- real-host HTTP integration tests for health, echo, cookie behavior, and Production isolation;
- outbound FSM_REST transport reuse with a deterministic no-network test transport;
- a local FSM_COS Moniker compatibility composition;
- a separate host-owned landing simulation with page/actor FSMs and a private 33 ms heartbeat.

The local composition and landing simulation are separate paths. The latter is not proof that the `RuntimeAssembly` returned by FSM_COS is the Experience being advanced. The fixed Moniker bundle and private landing runtime remain transitional.

## Required end-to-end proof

Before retiring transitional code, add tests demonstrating:

1. a valid canonical manifest selects the exact immutable artifact roots and transitive dependencies;
2. repository identity resolution and SHA-256 verification succeed, while missing/mismatched artifacts fail closed;
3. the trusted materializer produces bundles whose portable identity and Domain ID match the requested closure;
4. FSM_COS composes the intended closure and returns the expected `RuntimeAssembly`;
5. the canonical execution owner advances that same composition and exposes lifecycle/status/results;
6. WebApp renders those owner-reported results without independently advancing semantic state;
7. invalid requests, untrusted publishers, dependency conflicts, cancellation, disconnect, host shutdown, and execution failures do not leave orphaned work.

Tests should fail if a different hard-coded FSM advances instead, if a composition is never advanced, or if work continues after cancellation/disposal.

## State and observability

Keep these facts distinct:
- **discovered** — an identity is known;
- **available** — required artifacts resolve and validate;
- **requested** — the browser submitted an explicit action;
- **composed** — FSM_COS returned the requested assembly;
- **selected** — the host registry marks a runtime ID active;
- **running** — the canonical execution owner reports active execution;
- **completed / failed** — the canonical owner reports an outcome;
- **connected** — an optional companion/protocol connection is established;
- **immersive-capable / immersive-active** — browser/device capability and session state.

Do not infer running from composed or selected, connected from available, or public deployment from a passing build.

## Design principle

> WebApp is the web-facing host—not the Experience, not the composition engine, and not a competing execution runtime.
