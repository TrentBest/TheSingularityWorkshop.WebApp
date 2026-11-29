# Local Web Environment Emulation

## Purpose

WebApp can host deterministic local/test implementations of ordinary web contracts so application behavior can be exercised in CI without deployment or external infrastructure.

The current implementation provides two deliberately small probes, both available only in the ASP.NET Core Development and Testing environments.

## HTTP request echo

Send a request such as:

```http
POST /__emulation/echo?scenario=smoke
X-Test-Contract: present
```

The response identifies the provider as `webapp.local-test-emulator` and reports the HTTP method, path, query values, and header names. Header values are deliberately excluded.

The endpoint supports GET, POST, PUT, PATCH, and DELETE so tests can verify method-sensitive host behavior without invoking a real downstream service.

## Cookie transport round trip

Use `GET /__emulation/cookie?operation=set` to receive a deterministic, non-secret test cookie. Send that cookie back to `GET /__emulation/cookie?operation=read`; the response reports only whether the named cookie was present. Use `operation=clear` to receive an expired cookie instruction.

The cookie is named `webapp-emulation-session`, scoped to `/__emulation`, marked HttpOnly and SameSite=Strict, and marked Secure when the incoming request uses HTTPS. Its fixed value is a test marker, not an identity, credential, authenticated session, or authorization grant. The emulator has no server-side session store and makes no authentication decision.

Unknown operations return HTTP 400. Cookie values are never included in JSON responses.

## Trust boundary

- Neither endpoint is mapped in Production.
- Every successful response identifies the provider as `webapp.local-test-emulator` and the mode as `non-production-emulation`.
- The endpoints do not authenticate callers, authorize application actions, proxy requests, or impersonate an external service.
- The echo endpoint does not return header values, cookies, credentials, or request bodies.
- The cookie endpoint demonstrates cookie transport attributes and round-trip presence only; it does not implement session persistence.
- This is a contract probe, not a production mock-server framework.

Production authentication, authorization, credentials, session policy, and service trust remain real host responsibilities.

## Verification

The WebApp integration tests verify:
1. Testing mode exposes the echo endpoint and returns the provider identity.
2. Method, path, query, and header-name observations match the incoming request.
3. The cookie probe sets expected browser cookie attributes, recognizes a returned cookie without disclosing its value, and emits a clear instruction.
4. Unknown cookie operations return HTTP 400.
5. Production mode does not register the emulation endpoints and the echo route returns 404.

## REST client transport boundary

WebApp does not need to recreate a REST client or transport abstraction. The Workshop already provides [FSM_REST](https://github.com/TrentBest/TheSingularityWorkshop.FSM_REST), whose `IRestTransport` contract separates a REST capability from its communication mechanism. Its `HttpClientRestTransport` is the production HTTP adapter; tests can implement `IRestTransport` directly and return deterministic `RestResponse` values without network access.

The WebApp test suite references FSM_REST and includes a controlled 503 response test double. This proves the existing transport contract can be consumed by the web-host ecosystem; it does not introduce a second REST API or client framework.

When CI enables repository-source mode, FSM_REST must resolve its FSM_API dependency from the sibling `FSM_API/development` checkout as well. Mixing FSM_REST source with the published FSM_API package can place two incompatible versions of the same assembly identity in the test graph; the source-mode project reference prevents that split and keeps the graph aligned to development source.

Keep the boundary explicit:

- **Outbound REST calls:** FSM_REST owns request/response and transport contracts. WebApp or a domain MicroBundle supplies application policy and chooses/configures the transport.
- **Inbound HTTP endpoints:** ASP.NET Core and WebApp own route mapping, host lifecycle, cookies, headers, authentication/authorization policy, and server responses. FSM_REST is not an ASP.NET endpoint framework.
- **Test behavior:** a deterministic `IRestTransport` fake controls the downstream response; it must never be registered as a production provider.

Add further emulators only when a concrete host contract needs deterministic proof—for example controlled authentication outcomes or WebSocket/SSE behavior. Each must have an explicit non-production identity and tests proving it cannot be mistaken for a production provider.
