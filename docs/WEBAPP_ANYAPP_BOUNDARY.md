# WebApp ↔ AnyApp Boundary

## Goal

Define an **optional desktop companion** path for a browser-hosted Experience to open the same published Experience in the Windows/WPF AnyApp host and, when explicitly connected, exchange bounded runtime information.

This document is not WebApp's core runtime architecture. WebApp is AnyApp for the web: it independently validates web-delivered Experience content and composes it through FSM_COS. The bridge is only for Experiences that explicitly request desktop companion behavior. WebApp must still start, compose, and run its own Experience when desktop AnyApp is absent.

## Launch

The current launch concept is:

```
anyapp://experience/{experienceId}/{version}/{contentHash}?token=...
```

The URI is a **launch mechanism**, not an authority mechanism.

AnyApp must independently validate the requested Experience against its repository/runtime rules.

## Bridge

The local bridge is a loopback WebSocket protocol.

The intended flow is:

1. WebApp identifies an immutable published Experience.
2. User explicitly chooses **Open in AnyApp**.
3. WebApp creates a short-lived launch token.
4. Browser invokes the registered `anyapp://` protocol.
5. AnyApp starts or locates its local bridge.
6. AnyApp validates the launch request.
7. WebApp connects to the loopback endpoint.
8. Both sides exchange versioned capability/session information.
9. Explicit events and lifecycle updates may flow across the bridge.

## Security boundary

The bridge must never become a general-purpose command channel.

Forbidden protocol responsibilities include:

- arbitrary process execution
- arbitrary filesystem access
- arbitrary assembly loading requested by the browser
- shell commands
- credential transfer
- unrestricted local-network access

The bridge should instead expose a small, versioned vocabulary of operations.

## Trust

Trust should be layered:

1. browser user gesture
2. launch-token validation
3. loopback transport
4. Origin allowlist
5. session binding
6. protocol version validation
7. Experience identity validation
8. artifact verification
9. bounded command vocabulary

Failure at any layer should fail closed.

## Browser restrictions

The implementation must account for browser security behavior around:

- secure contexts
- mixed content
- local network permissions
- WebSocket access to loopback
- user gesture requirements for privileged browser APIs

The protocol documentation therefore describes intended behavior; actual browser/device compatibility must be verified during integration.

## Connection semantics

Connection state should be visible to the user.

Suggested lifecycle:

```
Disconnected
   ↓
Launching
   ↓
Connecting
   ↓
Connected
   ↓
Synchronizing
   ↓
Ready
   ↓
Disconnected
```

An error should identify the boundary that failed rather than presenting a generic "something went wrong".

## Independence

Neither host requires the other merely to start or execute its own Experience. WebApp composes web-hosted content through FSM_COS; desktop AnyApp composes desktop-hosted content through FSM_COS. The optional bridge exists only when a user/Experience explicitly requests companion behavior.

This preserves the browser as an independent distribution surface and the desktop app as an independent local host.

## Future direction

The optional bridge can eventually carry carefully defined Experience events, telemetry, viewport/capability observations, and synchronization state. None of these features may become a prerequisite for WebApp's ordinary manifest-driven execution.

It should remain deliberately smaller than the runtime itself.


## Desktop invitation (WebApp Pages)

The static Pages portal may offer a handoff to the Windows AnyApp host, but the invitation is subordinate to the browser experience:

- WebApp detects a Windows desktop using User-Agent Client Hints where available and conservative platform/user-agent fallback signals. Device detection is advisory, not an identity or security boundary.
- Mobile/tablet and non-Windows desktop clients receive no AnyApp invitation; the current distributable is Windows x64 only.
- Before rendering the invitation, the portal fetches AnyApp's published `download.json` and `build.json` over CORS and requires the expected schema, development distribution, exact matching source SHA, Windows executable path, SHA-256, positive byte count, and GitHub Actions run provenance. Missing, stale, invalid, or inaccessible metadata suppresses the invitation entirely.
- The CTA opens AnyApp's own Pages gateway. AnyApp remains responsible for the final download decision and its own metadata verification; WebApp never constructs an executable URL or downloads the binary itself.
- Dismissal is session-local. The invitation does not redirect, gate, or alter the active browser Experience. If browser storage is unavailable, dismissal still hides the invitation for the current view.
- This is a static Pages invitation, not an in-app protocol launch or proof that AnyApp is installed. The optional `anyapp://` launch and loopback bridge remain separate, explicitly user-initiated capabilities.
