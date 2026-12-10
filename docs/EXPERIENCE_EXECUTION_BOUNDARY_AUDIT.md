# Experience Execution Boundary Audit

**Branch reviewed:** `development`  
**Review date:** 2026-12-09  
**Scope:** WebApp, Experiences manifest contract, FSM_COS composition/registry, and MicroBundleRepository artifact resolution/materialization. This is a source audit, not proof of end-to-end WebApp execution.

## Finding

The central WebApp execution gap remains, but the shared architecture has advanced since the 2026-10-20 audit. The earlier wording that no artifact-to-bundle materializer exists is stale. Current development sources now provide a portable Experience manifest schema, immutable artifact identity and hash-verifying retrieval, and a portable REST catalog/materializer path. FSM_COS also has a runtime-experience host and registry.

Those additions do **not** establish a canonical execution owner for a composed `RuntimeAssembly`. FSM_COS explicitly describes its registry as composition-result retention and selection metadata only. It does not execute, schedule, stop, unload, or dispose MicroBundles. The WebApp prototype still has a separate host-owned landing simulation and private heartbeat. The integration must connect the canonical manifest and verified artifact closure to a real execution owner before that heartbeat can be retired.

## Current shared contracts verified on `development`

### 1. Experience identity

The Experiences repository publishes `docs/contracts/experience-manifest.schema.json` and an example. Schema version 1 requires an Experience ID/key/version/title, one or more immutable artifact roots, and semantic capability requirements. Each artifact root carries:

- `bundleId`: canonical hierarchical ontology identity (despite the historical property name, not a repository-local numeric ID);
- exact artifact `version`;
- `sha256`: 64-character digest.

The schema rejects additional properties and constrains portable identifiers. WebApp should consume this contract rather than invent another manifest.

### 2. Repository identity and verified bytes

MicroBundleRepository Core defines:

- `MicroBundleArtifactIdentity`: ontology + exact version + SHA-256;
- `MicroBundleArtifactAddress`: repository-local numeric storage ID + exact version + SHA-256;
- `MicroBundleArtifact`: copies the supplied bytes and computes SHA-256 before accepting them.

The REST repository resolves portable identity to an explicit repository-local binding, retrieves the artifact, validates its address, and constructs the hash-verifying artifact object. Repository storage IDs must not be confused with portable ontology identity or the MicroBundle's Domain runtime ID.

### 3. Artifact-to-MicroBundle materialization

MicroBundleRepository now defines `IMicroBundleArtifactMaterializer` and an `AssemblyMicroBundleArtifactMaterializer`. It also contains a portable materializer contract and `RestPortableMicroBundleCatalog` under `WORKSHOP_USE_REPOSITORY_SOURCES`.

The portable catalog:
- requires SHA-256 pins on roots and transitive dependencies;
- resolves each portable ontology/version/hash to a repository binding;
- retrieves and verifies artifact bytes;
- materializes and independently checks the returned portable identity and Domain ID/version;
- validates the complete portable dependency projection before publishing the catalog generation;
- allocates platform-local slots and records explicit slot-to-Domain-ID bindings.

**Latest Repository optimization (2026-12-09):** candidate [`692515f`](https://github.com/TrentBest/TheSingularityWorkshop.MicroBundleRepository/commit/692515fc720a96fadb5151d59780cb95843b9cab) adds `ResolveArtifactAsync(identity)`, which returns the durable identity binding paired with the fetched `MicroBundleArtifact`. The artifact constructor verifies downloaded bytes against the requested SHA-256, and `RestPortableMicroBundleCatalog` consumes the paired result rather than issuing a second artifact GET. The two-artifact transitive-closure regression now expects four REST requests rather than six. Repository reports Build/Test [#48236832958](https://github.com/TrentBest/TheSingularityWorkshop.MicroBundleRepository/actions/runs/48236832958), Package verification [#48236833174](https://github.com/TrentBest/TheSingularityWorkshop.MicroBundleRepository/actions/runs/48236833174), and Pages artifact validation [#48236833549](https://github.com/TrentBest/TheSingularityWorkshop.MicroBundleRepository/actions/runs/48236833549) passed; package publication and Pages deployment were skipped. This is a retrieval-efficiency improvement; it does not alter identity semantics or the WebApp package boundary.

**Slot-allocation follow-up (2026-12-10):** FSM_COS `development` now exposes `PlatformMicroBundleSlotIndex.ResolveOrAssignMany(IEnumerable<string>)`. It validates the complete ontology set before mutation, preserves existing assignments, allocates new slots deterministically, and persists all new assignments through one snapshot compare-and-swap/revision. Exact-head FSM_COS Pack/build/source-integration workflow [#48461398039](https://github.com/TrentBest/TheSingularityWorkshop.FSM_COS/actions/runs/48461398039) passed, including source integration and public-package compatibility; publication was skipped. The API is ready for the owning Repository adapter, but **Repository adoption is not yet implemented/verified**: `RestPortableMicroBundleCatalog` still calls the single-item API. Until that adapter changes, cancellation/storage failure can still leave unused stable reservations. This batch API also does not make catalog activation-generation publication atomic.

The portable catalog is a real shared artifact bridge, not a WebApp-local invention, but its current availability is narrower than a package consumer can use:

- `RestPortableMicroBundleCatalog.cs` and `IPortableMicroBundleArtifactMaterializer.cs` are both enclosed in `#if WORKSHOP_USE_REPOSITORY_SOURCES`.
- The adapter project defines that symbol only when `WorkshopUseRepositorySources=true`. Its ordinary package-consumer graph references FSM_COS `0.1.0-alpha.6` and MicroBundleDomain `1.0.1`; it does not compile the portable catalog/materializer types in that mode.
- WebApp's current project file references FSM_COS `0.1.0-alpha.7` and MicroBundleDomain `1.0.1`, but has no MicroBundleRepository.FSM_COS package or project reference in either build mode.

**Verified conclusion:** the portable catalog is currently a repository-source integration path, not a consumable published package contract, and WebApp does not yet reference it even in source mode. Do not describe the manifest-to-artifact path as integrated into WebApp. The next dependency decision belongs at the MicroBundleRepository/FSM_COS package boundary; no package version should be fabricated or published to bridge it.

**Security qualification:** `AssemblyMicroBundleArtifactMaterializer` loads managed assembly code in-process. Its own remarks state that it must be restricted to trusted publishers. A matching SHA-256 proves byte integrity, not publisher authorization, code safety, or sandboxing. Never accept arbitrary browser-selected assembly bytes or treat hash verification as a security sandbox.

### 4. FSM_COS composition and registry

FSM_COS `RuntimeExperienceHost.ComposeAndRegister` calls `IFsmCos.Execute`, registers the returned `RuntimeAssembly`, and exposes explicit activation/clear operations. `RuntimeExperienceRegistry` retains assemblies keyed by `RuntimeId` and tracks one selected ID.

FSM_COS's current Runtime Boundary and Runtime Experiences documents explicitly limit this helper:
- registration and activation are metadata operations;
- the registry does not schedule or execute a workflow;
- removal does not stop, unload, or dispose MicroBundles;
- `RuntimeAssembly` is a composition handoff, not a running application.

This is useful host-side composition-result retention, but it is **not** the canonical Experience execution owner.

### 5. Execution owner

The current FSM_Execution development tree inspected for this audit exposes a HeadlessAi host adapter, but no typed `RuntimeAssembly` integration was found in the inspected source tree. FSM_COS documentation also says its direct FSM_Execution `RuntimeAssembly` adapter is not implemented. FSM_API provides process-group progression primitives, but a primitive tick API is not by itself a host-neutral Experience lifecycle contract.

Therefore, the execution owner that binds the composed assembly to start/advance/stop/status/failure/cancellation/disposal remains **not established for WebApp**. This statement is narrower and more accurate than the prior claim that no artifact materialization path exists.

## WebApp source state

The WebApp development source still contains two distinct paths:

1. `WebAppCosRuntime` composes a host-local Moniker compatibility MicroBundle.
2. `WebAppExperienceRuntime` creates and advances its own page/actor FSMs, owns a 100-actor demonstration population, and runs a private 33 ms heartbeat.

Existing HTTP integration tests prove the actual ASP.NET host, health/echo/cookie behavior, Production isolation of test-only routes, and a deterministic FSM_REST transport failure. They do not prove that an Experience manifest resolves to a verified portable closure, that the resulting `RuntimeAssembly` is advanced by a canonical execution owner, or that its state drives the browser.

## Required WebApp integration sequence

1. **Consume the canonical manifest.** Parse and validate the Experiences schema/example without changing its identity semantics. Map portable ontology references through MicroBundleRepository's explicit identity binding; never conflate portable ontology, repository storage ID, platform slot, and Domain runtime ID.
2. **Verify the artifact path in both build modes.** Confirm the portable catalog/materializer is available in the package-consumer graph or establish the smallest shared package boundary needed to expose it. Preserve exact version and SHA-256 pins, cancellation, dependency closure validation, and fail-closed behavior.
3. **Establish trust policy.** Assembly materialization is in-process code execution. Define trusted publisher admission and host configuration before enabling it; hash integrity alone is insufficient.
4. **Locate or implement the execution owner in its proper shared layer.** It must bind the selected Experience and composed assembly to start, advance, stop, status, failure propagation, cancellation, and resource lifetime. Do not relabel FSM_COS registry activation as execution.
5. **Prove the vertical slice.** A manifest selects exact artifacts; repository resolution verifies them; FSM_COS composes the intended bundles; the canonical owner advances that same composition; the WebApp browser result changes from owner-reported state.
6. **Test negative and lifecycle cases.** Include missing/mismatched artifacts, hash mismatch, missing dependency, conflicting versions, untrusted publisher, invalid manifest, cancellation during preload/start, execution failure, host shutdown, and no orphaned work.
7. **Retire compatibility code only after proof.** Replace the private heartbeat and fixed Moniker bundle only when regression tests prove the new path. Preserve useful presentation behavior without keeping duplicate semantic lifecycle.

## Migration gates

| Gate | Evidence required | Current status |
|---|---|---|
| Canonical Experience identity | Consume schema-v1 manifest and preserve portable identity | **Shared schema exists; WebApp integration not proven** |
| Verified artifact closure | Repository resolve/download/hash verification and portable materialization | **Source-only adapter exists; absent from ordinary package graph and not referenced by WebApp** |
| Trusted publisher policy | Explicit admission/configuration for in-process assembly execution | **Not established by this audit** |
| FSM_COS composition | Requested closure yields expected `RuntimeAssembly` | **WebApp still uses local Moniker composition** |
| Canonical execution owner | Same assembly is started/advanced/stopped with observable lifecycle | **Not established for WebApp** |
| Browser manifestation | Owner-reported state drives HTTP/browser-visible result | **Not proven** |
| Retire private heartbeat | Lifecycle, failure, cancellation, shutdown, and disposal regressions pass | **Blocked** |

## Evidence standard

A schema, interface name, materializer, successful composition call, or registry activation is not end-to-end execution evidence. Evidence must connect the exact Experience manifest and immutable artifact identities to the actual composed bundles, the owner that advances those bundles, and an observable browser result. Tests should fail if a different hard-coded FSM advances instead, if a composition is never advanced, or if work continues after cancellation/disposal.

## Current conclusion

The shared ecosystem now has substantially more of the manifest-to-artifact-to-MicroBundle path than the October audit recorded. The missing WebApp link is no longer accurately described as “no materializer exists.” The remaining central gap is the execution/lifecycle owner and its integration with the verified portable closure. Keep WebApp's current landing simulation explicitly transitional; do not claim manifest-driven canonical execution or release readiness until the gates above are proven.
