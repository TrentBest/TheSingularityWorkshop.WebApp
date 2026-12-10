# WebApp Security Model

## Principle

The browser is an untrusted execution environment and a powerful user-facing surface. WebApp must never turn convenience into authority.

## Immutable identity and artifact retrieval

An Experience manifest references portable MicroBundle identity using canonical ontology + exact version + SHA-256. Keep this distinct from:
- repository-local numeric artifact storage ID;
- platform-local slot;
- MicroBundleDomain runtime ID.

Never treat a display name or URL alone as sufficient artifact identity. Resolve the portable identity through MicroBundleRepository's explicit binding, retrieve the exact artifact, and fail closed on missing or mismatched bytes. The repository artifact object verifies SHA-256 against the retrieved content.

**A digest is integrity evidence, not trust.** Matching bytes do not prove who published them, whether their code is safe, or whether execution is sandboxed.

## ASP.NET Core servicing baseline

The WebApp test project previously resolved `Microsoft.Extensions.Validation 10.0.15`, which the dependency audit identified under high-severity advisory [GHSA-rqwp-67g9-2w53](https://github.com/advisories/GHSA-rqwp-67g9-2w53) (CVE-2026-136568, validation-error accumulation denial of service). The test project now pins both `Microsoft.AspNetCore.Mvc.Testing 10.0.16` and `Microsoft.Extensions.Validation 10.0.16` in [`2031d13`](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/commit/2031d13803485a8055c7e67aa168087914572c56). Exact-head Build [#48476689276](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/48476689276) passed the dependency audit, source build, and source tests; Sith Policy [#48476689367](https://github.com/TrentBest/TheSingularityWorkshop.WebApp/actions/runs/48476689367) passed. Future deployments must run the patched .NET 10.0.16 runtime or later, not rely on an SDK-only update.

## Materialization and code execution

The shared assembly materializer loads managed .NET code in-process and requires trusted publishers. Before WebApp enables this path, the host must define an explicit publisher trust/admission policy and ensure only approved artifacts can reach materialization. Do not accept arbitrary browser-selected assembly bytes, dynamically load user uploads, or describe hash verification as a sandbox.

Keep artifact retrieval, identity verification, publisher authorization, materialization, composition, and execution as separate auditable steps. A successful materialization is not a successful composition; a successful composition is not a running Experience.

## Web-hosted Experience requests

WebApp is the web manifestation of the AnyApp host role. Browser input is intent, not authority to:
- load arbitrary assemblies;
- execute commands or access the host filesystem;
- bypass artifact validation or publisher policy;
- alter local runtime configuration;
- authorize a capability the Experience manifest or host policy does not permit.

Validate the canonical Experiences manifest and all bounded request fields before repository access or composition. Enforce resource limits and cancellation across manifest parsing, artifact retrieval, materialization, composition, and execution.

The web host must not depend on the desktop AnyApp process for its own runtime composition. Shared manifest/request-result contracts must remain host-neutral and must not drag WPF or desktop lifecycle into WebApp.

## Execution and lifecycle

FSM_COS composes and returns a `RuntimeAssembly`. Its optional `RuntimeExperienceRegistry` retains assemblies and tracks selected-runtime metadata; activation is not execution, and removal does not stop or dispose bundles.

The canonical execution owner must enforce lifecycle, authorization, cancellation, failure handling, and resource limits. WebApp must render its reported state and must not create a private heartbeat that advances semantic Experience state.

## Optional desktop launch and local bridge

The `anyapp://` protocol is an optional desktop-companion launch path for Experiences that explicitly request it. It accepts bounded launch intent, not arbitrary instructions. It is not the canonical execution path for ordinary WebApp Experiences.

Any loopback bridge must use:
- strict Origin validation;
- short-lived launch/session tokens;
- protocol version validation;
- message size limits and bounded message types;
- explicit session state and expiry;
- replay protection where applicable;
- rate/resource limits;
- explicit disconnect behavior.

## Local/test web emulation

The `/__emulation` echo and cookie probes are Development/Testing-only and must remain unavailable in Production. They demonstrate HTTP and cookie behavior; they do not provide a production service, identity, authentication, authorization, or server-side session store. Do not expose secret header or cookie values in diagnostic responses.

## XR and data minimization

XR APIs are capability- and user-consent-driven. Request only what the active Experience needs. Capability reports should contain only information needed for the current interaction; browser user-agent/platform information must not become a general-purpose fingerprinting database.

## No ambient authority

WebApp should not be able to:
- read arbitrary desktop files;
- invoke arbitrary desktop commands;
- upload arbitrary assemblies to AnyApp;
- alter local runtime configuration without an explicit protocol contract;
- silently downgrade from a verified artifact to an unverified artifact.

## Failure behavior and threat tests

Security failures should produce bounded, user-visible errors and terminate the affected operation. Test at minimum:
- invalid/missing Experience manifests and forged launch requests;
- missing artifact, hash mismatch, conflicting dependency versions, and unavailable repository;
- untrusted publisher and materializer identity mismatch;
- missing/expired tokens, token replay, invalid Origin, malformed JSON, oversized messages, unsupported protocol versions;
- duplicate session messages, disconnected peers, and browser refresh during active work;
- local-network permission denial;
- cancellation, execution failure, host shutdown, and proof that no work survives its owner.
