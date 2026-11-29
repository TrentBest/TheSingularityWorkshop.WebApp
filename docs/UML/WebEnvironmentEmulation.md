# WebEnvironmentEmulation

[Source: Infrastructure/WebEnvironmentEmulation.cs](../../Infrastructure/WebEnvironmentEmulation.cs)

## Responsibility

Maps deliberately narrow HTTP contract probes for local development and automated tests. These are not authentication providers, proxies, session stores, or production endpoints.

## Public surface

- `ProviderId`: stable identity string, `webapp.local-test-emulator`.
- `SessionCookieName`: stable test cookie name, `webapp-emulation-session`.
- `MapWebEnvironmentEmulation(IEndpointRouteBuilder)`: maps the probes only when the host environment is Development or Testing.

## HTTP probes

- `GET|POST|PUT|PATCH|DELETE /__emulation/echo`: reports provider/mode, method, path, query values, and sorted header names. It deliberately excludes header values, cookies, credentials, and request bodies.
- `GET /__emulation/cookie?operation=set|read|clear`: sets a fixed non-secret test marker cookie, observes only its presence on a subsequent request, or emits a deletion instruction. The cookie is HttpOnly, SameSite=Strict, scoped to `/__emulation`, and Secure on HTTPS requests. There is no server-side session store or authorization decision.
- Unknown cookie operations return HTTP 400.

## Trust boundary

The probes are not registered in Production. Every successful response identifies the provider and non-production mode. The cookie value is not returned by the endpoint and must never be treated as an identity or credential.

## UML

![WebEnvironmentEmulation class diagram](assets/WebEnvironmentEmulation.svg)
