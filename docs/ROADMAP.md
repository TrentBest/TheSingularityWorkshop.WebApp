# WebApp Roadmap

## Phase 0 — Host and boundary baseline

- [x] establish WebApp repository and .NET 10 ASP.NET Core Razor Components host
- [x] define WebApp as the web manifestation of the AnyApp host role
- [x] exercise the actual host over HTTP with `WebApplicationFactory`
- [x] add Development/Testing-only HTTP echo and cookie emulation with Production isolation
- [x] reuse FSM_REST for outbound REST transport and deterministic test doubles
- [x] compose a temporary host-owned Moniker bundle through FSM_COS
- [x] present the transitional landing simulation through Razor Components
- [ ] complete end-to-end review against Experiences, MicroBundleRepository, MicroBundleDomain, FSM_COS, FSM_Execution, and FSM_API

## Phase 1 — Canonical Experience manifest and artifact closure

- [ ] consume the Experiences schema-v1 manifest and example without inventing a WebApp identity format
- [ ] map portable ontology identity through MicroBundleRepository's explicit repository binding
- [ ] preserve the distinction between portable ontology, repository-local storage ID, platform slot, and Domain runtime ID
- [ ] verify portable catalog/materializer availability in package-consumer mode
- [ ] preserve exact version and SHA-256 pins across roots and transitive dependencies
- [ ] adopt FSM_COS `PlatformMicroBundleSlotIndex.ResolveOrAssignMany` in Repository after complete closure validation; prove one-revision batch persistence and no mutation on invalid closure
- [ ] keep batch slot reservation distinct from atomic catalog-generation activation
- [ ] fail closed on missing artifacts, digest mismatch, conflicting versions, invalid materialization, or dependency projection failure
- [ ] establish trusted-publisher admission before enabling in-process assembly materialization

## Phase 2 — Composition to canonical execution

- [ ] compose the manifest-selected closure through FSM_COS
- [ ] prove the expected `RuntimeAssembly` and associated Experience identity
- [ ] locate or implement the canonical execution owner in the correct shared layer
- [ ] define start, progression, stop, status, failure, cancellation, shutdown, and resource lifetime
- [ ] prove the exact composition returned by FSM_COS is the composition advanced by the execution owner
- [ ] do not treat FSM_COS registry selection metadata as execution
- [ ] replace the private WebApp heartbeat only after the canonical path and lifecycle tests pass

## Phase 3 — Browser host and observable results

- [ ] translate browser input into validated application-level requests
- [ ] expose lifecycle/status/results from the canonical execution owner
- [ ] render owner-reported state without WebApp advancing semantic state
- [ ] add browser-level end-to-end coverage for the manifest-to-visible-result journey
- [ ] test malformed/forged requests, oversized messages, origin validation, session expiry/replay, disconnect, cancellation, and shutdown
- [ ] keep local/test emulators clearly identified and unavailable in Production

## Phase 4 — Semantic presentation and WebPage consumption

- [ ] consume GUI semantic representation where appropriate
- [ ] keep browser rendering outside GUI Core
- [ ] establish semantic observer/view concepts
- [ ] preserve deterministic Experience identity across host manifestations
- [ ] let WebPage consume the reusable WebApp host contract rather than dictate WebApp architecture

## Phase 5 — XR

- [ ] capability discovery
- [ ] user-initiated immersive entry
- [ ] semantic observer mapping
- [ ] spatial interaction events
- [ ] browser/desktop synchronization only where an Experience requires a companion
- [ ] test against actual target hardware

## Phase 6 — Forge and authored webpages

WebApp is the browser host and presentation surface. It should consume page/Experience artifacts produced by Workshop authoring; authoring must not be faked by adding more fixed branches to `Home.razor` or `WebAppExperienceRuntime`.

- define page/Experience artifacts through canonical Workshop contracts
- let WebPage/Workshop authoring create and configure a manifest-backed page
- compose declared capabilities through FSM_COS
- execute through the canonical owner
- preview and inspect the resulting Experience through WebApp
- publish only after artifact identity, trusted publisher authorization, and repository boundaries are proven

## Pages destination

The intended visitor destination is **Web Host Operations Gateway**: an evidence-led visit through the actual HTTP host boundary, deterministic local/test emulation, verified artifact route, composition/execution distinction, and exact source/CI evidence. The current Pages portal is static and must not be represented as the live ASP.NET runtime. The Pages workflow's automatic deployment path must be explicitly gated before editing its trigger paths or site content.

## Non-goals

WebApp is not intended to:
- become the desktop runtime;
- duplicate FSM_COS or FSM_Execution;
- become a general-purpose code execution service;
- require Unity or make WebXR mandatory;
- require desktop AnyApp for ordinary web-hosted Experiences;
- treat browser state as immutable Experience state;
- treat a composed or selected runtime as a running Experience.
