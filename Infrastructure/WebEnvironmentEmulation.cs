using Microsoft.AspNetCore.Http;

namespace TheSingularityWorkshop.WebApp.Infrastructure;

/// <summary>
/// Exposes a deliberately small HTTP contract probe for local development and automated tests.
/// This is an emulator, not an authentication, proxy, or production service.
/// </summary>
public static class WebEnvironmentEmulation
{
    public const string ProviderId = "webapp.local-test-emulator";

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

        return endpoints;
    }
}
