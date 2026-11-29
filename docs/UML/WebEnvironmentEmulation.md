# WebEnvironmentEmulation

[Source: Infrastructure/WebEnvironmentEmulation.cs](../../Infrastructure/WebEnvironmentEmulation.cs)

## Responsibility

Maps one deliberately narrow HTTP echo endpoint for local development and automated tests. It is not an authentication provider, proxy, service emulator, or production endpoint.

## Public surface

- `ProviderId`: stable identity string, `webapp.local-test-emulator`.
- `MapWebEnvironmentEmulation(IEndpointRouteBuilder)`: maps `/__emulation/echo` only when the host environment is Development or Testing.

## Request and response

The route accepts GET, POST, PUT, PATCH, and DELETE. Its response contains the provider identity, non-production mode marker, HTTP method, path, query values, and sorted header names. It deliberately excludes header values, cookies, credentials, and request bodies.

## Trust boundary

The route is not registered in Production. This is a deterministic host contract probe, not a substitute for real authentication, authorization, or downstream service trust.

## UML

![WebEnvironmentEmulation class diagram](assets/WebEnvironmentEmulation.svg)

