# WebApp Engineering Readiness

**Readiness review date: 2026-12-20. Release state: not release-ready.** No percentage is carried forward: the former 55% estimate and its evidence snapshot were dated October 2026 and are not a defensible current estimate. This ledger distinguishes source/build evidence from architectural completion and public deployment.

**Branch policy:** active work on `development`; `master` remains the published immutable state.  
**Earlier fully green baseline:** `92eace7fa0335dd93deb55f90a352b244af90e7c` ([Build #48216466407](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/48216466407), [Sith Policy #48216466534](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/48216466534)).  
**Latest exact-head green implementation checkpoint:** `2031d13803485a8055c7e67aa168087914572c56`; Build #48476689276 and Sith Policy #48476689367 passed for this exact SHA. The earlier audit failure exposed transitive `Microsoft.Extensions.Validation 10.0.15` (GHSA-rqwp-67g9-2w53). The test project now pins both `Microsoft.AspNetCore.Mvc.Testing` and `Microsoft.Extensions.Validation` to patched `10.0.16`; the exact-head dependency audit, source build, and source tests passed. Keep the deployed .NET 10 runtime at 10.0.16 or later. **Latest verified implementation checkpoint before this readiness refresh:** [`663d19ce33eb41549fea2dc901d901265e9da645`](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/commit/663d19ce33eb41549fea2dc901d901265e9da645); Build [#49079282896](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/49079282896) and Sith Policy [#49079282875](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/49079282875) both passed for that exact SHA. Build #299 completed the full sibling-source restore, dependency audit, build, and test path. The heartbeat regression now waits for both root activation and population accounting. The Pages proof-dock source commit [`a9c3db2e9ec54eb1dc221d294406b247b2ec0d76`](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/commit/a9c3db2e9ec54eb1dc221d294406b247b2ec0d76) passed Build [#50729683889](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/50729683889) and Sith Policy [#50729683864](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/50729683864). The subsequent readiness/documentation head [`e926d4869ce064fa6593833f9f9b2636025d63bf`](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/commit/e926d4869ce064fa6593833f9f9b2636025d63bf) passed Build [#50729688119](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/50729688119) and Sith Policy [#50729688104](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/50729688104).
**NuGet publication, release, merge, and `master` modification:** remain unauthorized. **Pages deployment on `development`: explicitly authorized by the user on 2026-12-20**, subject to existing source verification and the exact `development`/`master` branch-pair gate.

## Verified WebApp capabilities

- **Security dependency remediation verified:** Build #48476310553 initially exposed [GHSA-rqwp-67g9-2w53](https://github.com/advisories/GHSA-rqwp-67g9-2w53) through transitive `Microsoft.Extensions.Validation 10.0.15` in the test project. Updating only the test host was insufficient; the project now pins both `Microsoft.AspNetCore.Mvc.Testing` and `Microsoft.Extensions.Validation` to `10.0.16` in [`2031d13`](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/commit/2031d13803485a8055c7e67aa168087914572c56). Exact-head Build #48476689276 passed dependency audit, source build, and source tests; Sith Policy #48476689367 passed. Future deployed hosts must also run .NET 10.0.16 or later.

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
- **Latest Repository optimization (2026-12-09):** candidate `692515f` adds `ResolveArtifactAsync(identity)`, returning the durable identity binding and the hash-validated artifact from one resolution operation. The two-artifact closure regression now expects four REST requests rather than six. Repository reports Build/Test [#48236832958](https://github.com/TrentBest/TheSingularityWorkshop.MicroBundleRepository/actions/runs/48236832958), Package verification [#48236833174](https://github.com/TrentBest/TheSingularityWorkshop.MicroBundleRepository/actions/runs/48236833174), and Pages artifact validation [#48236833549](https://github.com/TrentBest/TheSingularityWorkshop.MicroBundleRepository/actions/runs/48236833549) passed; package publication and Pages deployment were skipped. This reduces duplicate payload transfer without weakening SHA-256 verification or changing portable identity semantics.
- **Slot-allocation follow-up (2026-12-10):** FSM_COS `development` now exposes `PlatformMicroBundleSlotIndex.ResolveOrAssignMany(IEnumerable<string>)`. It validates the complete ontology set before mutation, preserves existing assignments, allocates new slots deterministically, and persists the batch in one snapshot compare-and-swap/revision. FSM_COS exact-head Pack/build/source-integration workflow [#48461398039](https://github.com/TrentBest/TheSingularityWorkshop.FSM_COS/actions/runs/48461398039) passed, including source integration and public-package compatibility; publication was skipped. **Repository adoption is still pending:** `RestPortableMicroBundleCatalog` continues to call the single-item API. Until Repository changes and validates that adapter, its current per-slot durable writes can still leave unused reservations after cancellation/storage failure. Batch slot reservation also does not make catalog activation-generation publication atomic.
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
- [ ] Adopt FSM_COS `ResolveOrAssignMany` in `RestPortableMicroBundleCatalog` after full closure/materializer/digest/dependency validation; add Repository-owned regression tests proving one batch persistence revision and no mutation on invalid closure. Keep atomic catalog activation-generation publication as a separate gate.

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

The site currently introduces WebApp as “AnyApp, for the web” and describes its role and transitional state. A source review on 2026-12-12 found a specific diagram drift: `docs/site/index.html` presents `Browser input → WebApp adapter → AnyApp intent → FSM_COS → FSM_API progression → Observable result`. That is an intended/illustrative path, not the proven current pipeline. The current shared target is canonical Experience manifest → verified MicroBundleRepository artifacts → FSM_COS `RuntimeAssembly` composition → a typed FSM_Execution handoff that is not yet implemented/verified for WebApp → WebApp presentation. In particular, FSM_API progression primitives do not by themselves prove the missing host lifecycle adapter. This mismatch is recorded here rather than silently leaving the static page to imply an operational integration.

The next destination concept is **Web Host Operations Gateway**: visitors should inspect the actual ASP.NET host boundary, a clearly labelled local/test emulator, request/response behavior, and exact source/CI evidence. StoryBuilder's shared Pages grammar should provide arrival, purpose, composition, proof, and handoff continuity; WebApp owns only its local technical facts. The page must distinguish real host behavior from illustrative architecture and must not imply a production service, manifest-driven Experience runtime, or live telemetry that is not implemented.

The user explicitly authorized frequent GitHub Pages deployment from `development` on 2026-12-20. The existing workflow invokes the pinned reusable CiAi deploy workflow after source verification and the exact `development`/`master` branch-pair gate pass. The site is a static architecture/proof portal, not the live ASP.NET WebApp runtime. Record deployment-service confirmation separately from independent browser/device acceptance.

## Authorization

Continue implementation, documentation, and Pages updates on `development`. The user has authorized Pages deployment through the existing guarded workflow. NuGet/package publication, release, merge, branch deletion, and `master` modification remain unauthorized. Treat a passing build as build evidence, a successful Pages job as deployment-service evidence, and neither as proof of canonical runtime execution or browser/device acceptance.


## Exact-source Pages validation

The Pages workflow checks out the current WebApp development source together with the same development sibling graph used by the source-integration build: FSM_REST, FSM_API, FSM_UserIO, MicroBundleDomain, FSM_COS, and GUI. It restores, builds, and tests with `WorkshopUseRepositorySources=true` before uploading `docs/site`. This is intentional: development must not require publishing an unpublished sibling NuGet prerelease merely to render its preview. The canonical branch-pair gate still controls deployment; pull requests remain artifact-only.


## Latest Pages deployment evidence

The refreshed proof dock and strict executable manifest-reader checks were deployed successfully from `development` at exact source commit [`0360b39ca0ae15555db5d3aaa2f9742b9b362b3c`](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/commit/0360b39ca0ae15555db5d3aaa2f9742b9b362b3c) by [WebApp Pages workflow #23](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/50732483586). The deployment log records `pages_build_version = 0360b39ca0ae15555db5d3aaa2f9742b9b362b3c`, reports success, and sets the environment URL to https://trentbest.github.io/TheSingularityWorkshop.WebApp/. The uploaded Pages artifact digest is `sha256:131c8e8850053783ecc15dc8069d1872e7508ddfcb6ad3d23d44797867958e60`.

At the exact deployment source head:
- [Build #341](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/50732483216): .NET 10 source integration, dependency audit, build, and tests passed; published-package-build was skipped.
- [Sith Policy #159](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/50732483233): passed; exactly `development` and `master` exist.
- [Pages workflow #23](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/50732483586): sibling source restore/build/tests, canonical Experiences manifest staging and validation, strict executable manifest-reader checks, static entry-point checks, artifact upload, branch gate, and deployment all passed.

This confirms GitHub Pages deployment-service success, not independent browser/device acceptance. The deployed site remains a static architecture/proof portal, not the live ASP.NET WebApp runtime. NuGet/package publication remains frozen.

## Executable manifest-reader verification

The Pages workflow checks out the canonical Experiences development fixture and stages it as `docs/site/experience-manifest.json`. It then runs `scripts/test-experience-manifest.mjs`, which executes the actual `docs/site/experience-manifest.js` reader in a Node VM with controlled DOM and fetch implementations. Assertions cover successful rendering of Experience identity, immutable artifact root/digest, and semantic requirements; malformed top-level shape; invalid artifact digest; malformed semantic version; HTTP 503 failure; and the no-target/no-fetch path. The reader validates each artifact's non-empty ontology/version and 64-character hexadecimal SHA-256 pin, plus each requirement's capability ID, required flag, and minimum/maximum-exclusive semantic-version structure before rendering.

This is deterministic script-level coverage of the browser reader, not full browser/device end-to-end acceptance. The fixture remains an example, not a published or verified artifact closure; the page does not resolve Repository bytes, compose FSM_COS, or activate FSM_Execution.
