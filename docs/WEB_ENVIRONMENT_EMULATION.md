# Local Web Environment Emulation

## Purpose

WebApp can host deterministic local/test implementations of ordinary web contracts so application behavior can be exercised in CI without deployment or external infrastructure.

The first implementation is intentionally small: an HTTP echo endpoint available only in the ASP.NET Core Development and Testing environments.

## Try it

Start WebApp with the environment set to Development, then send:

```http
POST /__emulation/echo?scenario=smoke
X-Test-Contract: present
```

The response identifies the provider as `webapp.local-test-emulator` and reports the HTTP method, path, query values, and header names. Header values are deliberately excluded.

The endpoint supports GET, POST, PUT, PATCH, and DELETE so tests can verify method-sensitive host behavior without invoking a real downstream service.

## Trust boundary

- The endpoint is not mapped in Production.
- The provider labels every response as `non-production-emulation`.
- It does not authenticate callers, authorize application actions, proxy requests, or impersonate an external service.
- Header values, cookies, credentials, and request bodies are not returned.
- This is a contract probe, not a production mock-server framework.

Production authentication, authorization, credentials, and service trust remain real host responsibilities.

## Verification

The WebApp integration tests verify:
1. Testing mode exposes the endpoint and returns the provider identity.
2. Method, path, query, and header-name observations match the incoming request.
3. Production mode does not register the endpoint and returns 404.

## Next extensions

Add further emulators only when a concrete host contract needs deterministic proof—for example session/cookie behavior, controlled authentication outcomes, REST service doubles, or WebSocket/SSE behavior. Each emulator must have an explicit non-production identity and tests proving it cannot be mistaken for a production provider.
