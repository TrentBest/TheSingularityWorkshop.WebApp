# WebApp Engineering Readiness

**Readiness review date: 2026-12-09. Release state: not release-ready.** No percentage is carried forward: the former 55% estimate and its evidence snapshot were dated October 2026 and are not a defensible current estimate. This ledger distinguishes source/build evidence from architectural completion and public deployment.

**Branch policy:** active work on `development`; `master` remains the published immutable state.  
**Latest verified source checkpoint before this documentation refresh:** `fd20f67b4db8ed88b334aa64bf3a04f9d81b41ba`.  
**Exact-head CI:** [Build #48012754316](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/48012754316) passed; [Sith Policy #48012754171](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/48012754171) passed. These runs validate that source checkpoint, not the documentation commits that follow.  
**Release, package publication, merge, and Pages deployment:** not authorized.

## Verified WebApp capabilities

- .NET 10 ASP.NET Core Razor Components host with Interactive Server rendering.
- Real-host HTTP integration tests through `WebApplicationFactory<Program>`.
- `GET /health`, plus Development/Testing-only `/__emulation/echo` and `/__emulation/cookie` endpoints.
- Cookie probe demonstrates only a fixed non-secret marker cookie; it does not provide server-side sessions, identity, authentication, or authorization.
- Tests cover Production isolation of the emulation routes.
- FSM_REST is reused for outbound REST transport; a deterministic `IRestTransport` test double proves a controlled 503 without network access.
- Existing local FSM_COS composition and browser-facing landing simulation remain transitional and separate.

## Current architectural truth

WebApp is **AnyApp for the web**: a host for browser input, web protocols, server lifecycle, and presentation. It is not a second composition engine or the authority for Experience semantics/execution.

The shared development stack has progressed beyond the October audit:

- **Experiences** publishes a schema-v1 host-independent manifest with Experience identity, portable artifact roots (ontology + exact version + SHA-256), and semantic capability requirements.
- **MicroBundleRepository** has portable identity resolution, repository-local storage bindings, immutable artifact bytes with SHA-256 verification, and a portable REST catalog/materializer path.
- **FSM_COS** composes MicroBundles into `RuntimeAssembly` and now offers `RuntimeExperienceHost` / `RuntimeExperienceRegistry` to retain compositions and select a runtime ID.
- **Important boundary:** FSM_COS documents that this registry is metadata only. It does not start, advance, schedule, stop, unload, or dispose MicroBundles.
- **Important security boundary:** the assembly materializer loads managed code in-process and must be restricted to trusted publishers. A valid content hash proves integrity, not publisher authorization, code safety, or sandboxing.
- The portable repository catalog/materializer is source-only today: both portable types are excluded from the ordinary package build by `#if WORKSHOP_USE_REPOSITORY_SOURCES`. The adapter project's package mode references FSM_COS `0.1.0-alpha.6` and MicroBundleDomain `1.0.1`; WebApp references FSM_COS `0.1.0-alpha.7` and MicroBundleDomain `1.0.1`, and does not reference the adapter project/package in either mode. This is a confirmed dependency gap, not merely an unverified package test.
- The inspected FSM_Execution development source did not expose a typed `RuntimeAssembly` adapter. FSM_COS documentation likewise says its direct adapter is not implemented. A canonical Experience execution owner integrated with the composed assembly is therefore still not established for WebApp.

See [Experience Execution Boundary Audit](EXPERIENCE_EXECUTION_BOUNDARY_AUDIT.md) for exact source-backed contract details and migration gates.

## Remaining implementation gates

### 1. Manifest and artifact integration

- [ ] Consume the canonical Experiences schema-v1 manifest; do not create a WebApp-specific identity schema.
- [ ] Map portable ontology identity through the repository's explicit identity binding. Keep portable ontology, repository-local storage ID, platform slot, and Domain runtime ID distinct.
- [ ] Agree and implement a supported package boundary for the portable catalog/materializer; it is currently compiled only in repository-source mode and is not referenced by WebApp. Do not invent or publish a package version to close this gap.
- [ ] Preserve exact version and SHA-256 pins across roots and transitive dependencies; fail closed on missing, conflicting, or mismatched identities.
- [ ] Define trusted-publisher admission and host configuration before allowing in-process assembly materialization.

### 2. Composition and execution ownership

- [ ] Replace the fixed local Moniker compatibility catalog with the canonical manifest-selected artifact closure.
- [ ] Compose the requested closure through FSM_COS and prove the expected `RuntimeAssembly` is returned.
- [ ] Locate or implement the canonical execution/lifecycle owner in the correct shared layer. It must own start, progression, stop, status, failure, cancellation, and resource lifetime.
- [ ] Prove that the exact assembly composed from the manifest is the one advanced by that owner. FSM_COS registry activation is not execution.
- [ ] Replace `WebAppExperienceRuntime`'s host-owned page/actor FSMs and private 33 ms heartbeat only after the replacement path passes lifecycle regression tests.
- [ ] Render owner-reported state in Razor/browser presentation without WebApp independently advancing semantic state.

### 3. Host and security behavior

- [ ] Keep inbound ASP.NET hosting distinct from outbound FSM_REST transport.
- [ ] Add deterministic tests for malformed manifests, forged launch requests, missing artifacts, hash mismatch, untrusted publishers, missing/conflicting dependencies, oversized messages, origin validation, session expiry/replay, disconnect, cancellation, shutdown, and no orphaned execution.
- [ ] Keep local/test emulators visibly identified and Development/Testing-only. Do not represent them as production services or real identity providers.
- [ ] Add browser-level end-to-end coverage for the canonical manifest-to-visible-result journey and critical failure states.

### 4. Documentation and evidence

- [ ] Refresh README, architecture, implementation notes, roadmap, security model, UML, and readiness from the same exact source revision.
- [ ] Keep diagrams explicit about composition versus execution and verified artifacts versus trusted code.
- [ ] Extend source-to-UML inventory beyond the current manually maintained C# inventory; no Roslyn declaration drift detector or generated UML is claimed.
- [ ] Re-run and record build, tests, documentation validation, and Sith Policy against the exact final development SHA.
- [ ] Keep Pages publication readiness unverified until a separately authorized deployment succeeds and the live route is checked.

## Pages governance and visitor destination

The Pages workflow currently has an automatic deploy job conditioned on `github.ref == 'refs/heads/development'`; it does not require an explicit `deploy=true` approval input. Its verification job builds/tests the solution and uploads the static `docs/site` artifact. The deployed site is therefore a static architecture portal, not the live ASP.NET WebApp runtime.

The site currently introduces WebApp as “AnyApp, for the web” and describes its role and transitional state. The next destination concept is **Web Host Operations Gateway**: visitors should inspect the actual host boundary, a clearly labelled local/test emulator, request/response behavior, and exact source/CI evidence. The page must distinguish real host behavior from illustrative architecture and must not imply a production service, manifest-driven Experience runtime, or live telemetry that is not implemented.

Before editing `docs/site/**` or the Pages workflow, resolve the automatic deployment gate. No site edit or deployment is included in this readiness refresh.

## Authorization

No package publication, release, merge, Pages deployment, branch deletion, or `master` modification is authorized by this document. Continue implementation and validation on `development`; treat a passing build as build evidence, not as publication or runtime proof.
