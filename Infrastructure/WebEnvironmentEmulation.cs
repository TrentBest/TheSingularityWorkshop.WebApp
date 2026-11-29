using Microsoft.AspNetCore.Http;

namespace TheSingularityWorkshop.WebApp.Infrastructure;

/// <summary>
/// Exposes deliberately small HTTP contract probes for local development and automated tests.
/// These emulators are not authentication, proxy, or production services.
/// </summary>
public static class WebEnvironmentEmulation
{
    public const string ProviderId = "webapp.local-test-emulator";
    public const string SessionCookieName = "webapp-emulation-session";
    private const string SessionCookieValue = "local-test-session";

    public static IEndpointRouteBuilder MapWebEnvironmentEmulation(this IEndpointRouteBuilder endpoints)
    {
        ArgumentNullException.ThrowIfNull(endpoints);

        var environment = endpoints.ServiceProvider
            .GetRequiredService<IWebHostEnvironment>();

        if (!environment.IsDevelopment() && !environment.IsEnvironment("Testing"))
            return endpoints;

        endpoints.MapMethods("/__emulation/echo", ["GET", "POST", "PUT", "PATCH", "DELETE"],
            (HttpContext context) => Results.Ok(new
            {
                provider = ProviderId,
                mode = "non-production-emulation",
                method = context.Request.Method,
                path = context.Request.Path.Value,
                query = context.Request.Query.ToDictionary(
                    pair => pair.Key,
                    pair => pair.Value.ToString()),
                headerNames = context.Request.Headers.Keys
                    .OrderBy(name => name, StringComparer.OrdinalIgnoreCase)
                    .ToArray()
            }))
            .WithName("WebEnvironmentEmulationEcho");

        endpoints.MapGet("/__emulation/cookie", (HttpContext context, string? operation) =>
        {
            var normalizedOperation = operation?.Trim().ToLowerInvariant();
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                IsEssential = true,
                SameSite = SameSiteMode.Strict,
                Secure = context.Request.IsHttps,
                Path = "/__emulation"
            };

            switch (normalizedOperation)
            {
                case "set":
                    context.Response.Cookies.Append(SessionCookieName, SessionCookieValue, cookieOptions);
                    return Results.Ok(CookieObservation("set", cookiePresent: true));

                case "read":
                    return Results.Ok(CookieObservation(
                        "read",
                        context.Request.Cookies.ContainsKey(SessionCookieName)));

                case "clear":
                    context.Response.Cookies.Delete(SessionCookieName, cookieOptions);
                    return Results.Ok(CookieObservation("clear", cookiePresent: false));

                default:
                    return Results.BadRequest(new
                    {
                        provider = ProviderId,
                        mode = "non-production-emulation",
                        error = "operation must be set, read, or clear"
                    });
            }
        }).WithName("WebEnvironmentEmulationCookie");

        return endpoints;
    }

    private static object CookieObservation(string operation, bool cookiePresent) => new
    {
        provider = ProviderId,
        mode = "non-production-emulation",
        operation,
        cookieName = SessionCookieName,
        cookiePresent
    };
}
