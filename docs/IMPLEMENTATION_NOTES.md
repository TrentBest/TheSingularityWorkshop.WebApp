# Implementation Notes

WebApp is the Workshop's browser-facing host manifestation: **AnyApp for the web**. It owns ASP.NET hosting, inbound HTTP/browser boundaries, web-specific adapters, server lifecycle, and presentation of observable results. It must not become a second composition engine or a competing semantic execution runtime.

The development branch contains a .NET 10 ASP.NET Core Razor Components host using Interactive Server rendering, a local FSM_COS composition path for a host-owned Moniker compatibility bundle, and a separate FSM_API-driven landing Experience with a 100-slot living-actor population. The latter still uses a private 33 ms heartbeat. These are transitional paths, not the canonical manifest-driven Experience runtime.

## Local web-environment emulation

The host maps HTTP echo and cookie-transport probes under `/__emulation` only in `Development` and `Testing`. Their provider identity is `webapp.local-test-emulator`. Echo responses expose method, path, query values, and header names but not header values. The cookie probe demonstrates a fixed non-secret marker cookie's set/read-presence/clear round trip; it is not a server-side session store, identity, authentication, or authorization grant. Integration tests cover cookie attributes, redacted value, invalid operations, and Production route isolation. See [Local Web Environment Emulation](WEB_ENVIRONMENT_EMULATION.md).

## Dependency and authority boundaries

```
Browser input / HTTP
        |
        v
WebApp — web host, adapters, server lifecycle, presentation
        |
        +---- consumes Experiences manifest and capability requirements
        |
        +---- consumes MicroBundleRepository identity/artifact contracts
        |
        v
FSM_COS — resolve catalog entries, compose, return RuntimeAssembly
        |
        v
Canonical execution owner — start/advance/stop/status/lifecycle
        |
        v
Observable Experience state / results
        |
        v
WebApp browser presentation
```

Ownership remains separate:

- **Experiences** owns canonical Experience identity, manifest schema, and Experience content.
- **MicroBundleRepository** owns immutable artifact identity, repository storage bindings, artifact retrieval, and hash-verified bytes.
- **MicroBundleDomain** owns MicroBundle runtime contracts and portable bundle identity/dependencies.
- **FSM_COS** owns composition and the `RuntimeAssembly` handoff. Its `RuntimeExperienceHost` / `RuntimeExperienceRegistry` retain compositions and selected-runtime metadata only; they do not execute workflows or manage bundle resource lifetime.
- **FSM_Execution** owns workflow execution within its implemented contract. The inspected development source does not yet expose a typed `RuntimeAssembly` adapter.
- **FSM_API** supplies state/process-group progression primitives; a primitive tick call is not by itself a complete Experience lifecycle owner.
- **WebApp** owns the browser/server manifestation and must consume canonical execution state rather than privately advancing semantic state.

## Artifact identity and materialization

Experiences schema v1 defines artifact roots with a canonical hierarchical ontology identifier (the historical JSON property is named `bundleId`), exact version, and SHA-256. That ontology is not the repository-local numeric storage ID or the MicroBundle's Domain runtime ID.

MicroBundleRepository now provides:
- `MicroBundleArtifactIdentity` for ontology/version/hash;
- explicit resolution to a repository-local artifact address;
- `MicroBundleArtifact`, which copies the bytes and verifies SHA-256;
- portable REST closure resolution and materialization contracts;
- platform-local slot-to-Domain-ID bindings.

The inspected `RestPortableMicroBundleCatalog` stages the full portable dependency closure, requires digest pins on roots and transitive dependencies, validates materialized identity and dependency projection, then publishes the catalog generation. The inspected portable path is guarded by `WORKSHOP_USE_REPOSITORY_SOURCES`; WebApp must verify that the required contract is available in the package-consumer build graph before relying on it.

**Slot allocation status (2026-12-10):** FSM_COS now provides the batch `PlatformMicroBundleSlotIndex.ResolveOrAssignMany` API, validated by exact-head workflow [#48461398039](https://github.com/TrentBest/TheSingularityWorkshop.FSM_COS/actions/runs/48461398039). The API validates the complete ontology set before mutation and persists new assignments in one revision. Repository has not yet adopted it: its portable catalog still uses the single-item API, so the prior unused-reservation caveat remains until Repository-owned adoption and tests land. This is separate from atomic catalog-generation activation.

The assembly materializer loads managed code in-process. Its own contract requires trusted publishers. SHA-256 is integrity evidence, not publisher authorization, code safety, or sandboxing. Do not accept arbitrary browser-selected assembly bytes or claim that hash verification makes code safe.

## Current implementation slice

The current WebApp source proves:
1. the ASP.NET Core browser host starts;
2. `GET /health` is exercised over the real host using `WebApplicationFactory<Program>`;
3. Development/Testing-only echo and cookie probes are exercised, with Production route isolation;
4. outbound FSM_REST transport behavior can be tested with a deterministic test double and no network;
5. a local Moniker composition path exists;
6. a separate host-owned landing simulation advances page/actor FSMs and presents them through Razor Components.

The last two paths are not yet joined. The local composition result is not proven to be the Experience advanced by `WebAppExperienceRuntime`. The browser simulation must remain explicitly transitional until the canonical vertical slice is proven.

## Next implementation slice

1. Consume the Experiences schema-v1 manifest without inventing a WebApp-specific identity format.
2. Resolve portable ontology/version/hash through MicroBundleRepository's explicit identity binding; keep repository-local storage IDs, platform slots, and Domain runtime IDs distinct.
3. Verify the portable materializer/catalog is available in package-consumer mode and define trusted-publisher admission before in-process code loading.
4. Compose the exact manifest-selected closure through FSM_COS and retain the resulting `RuntimeAssembly`.
5. Locate or implement the canonical execution owner in the correct shared layer. It must own start, advancement, stop, status, failure propagation, cancellation, and resource lifetime; FSM_COS registry activation is not execution.
6. Prove that the exact assembly composed from the requested manifest is the assembly advanced by that owner.
7. Expose owner-reported state to the browser presentation without a WebApp-owned semantic heartbeat.
8. Only after regression coverage passes, replace the fixed Moniker catalog and private landing simulation.

## Tests

Keep tests organized around boundaries:
- manifest schema and portable identity preservation;
- repository resolution, exact version/hash, dependency closure, and fail-closed behavior;
- materializer identity and trusted-publisher policy;
- FSM_COS composition result and selected runtime metadata;
- execution-owner start/progression/stop/status/failure/cancellation/disposal;
- browser request validation, origin/session boundaries, and observable result presentation;
- Production isolation of local/test emulation.

Integration tests must fail if a hard-coded host FSM advances instead of the manifest-selected composition, if composed bundles are never advanced, or if execution survives cancellation/disposal.

## Rendering

Browser rendering may use browser-native implementation details, but semantic meaning belongs to the shared Experience and GUI contracts. Do not add WPF, WinUI, Unity, Three.js, or browser DOM types to shared semantic contracts.
