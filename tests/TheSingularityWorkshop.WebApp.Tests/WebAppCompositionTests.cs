using System.Threading;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Hosting;
using TheSingularityWorkshop.WebApp.Infrastructure;
using TheSingularityWorkshop.FSM_REST;
using Xunit;

namespace TheSingularityWorkshop.WebApp.Tests;

public sealed class WebAppCompositionTests
{
    [Fact]
    public async Task Rest_transport_double_returns_a_controlled_response_without_network_io()
    {
        var expected = new RestResponse(
            503,
            "Service Unavailable",
            new Dictionary<string, string>
            {
                ["X-Emulation-Provider"] = WebEnvironmentEmulation.ProviderId
            },
            """{"error":"controlled-outage"}""");
        var transport = new DeterministicRestTransport(expected);
        var request = new RestRequest(
            "GET",
            new Uri("https://catalog.test/items/42"),
            new Dictionary<string, string> { ["X-Test-Request"] = "rest-contract" });

        var response = await transport.SendAsync(request);

        Assert.Same(expected, response);
        Assert.Same(request, transport.LastRequest);
        Assert.Equal(503, response.StatusCode);
        Assert.False(response.IsSuccessStatusCode);
        Assert.Equal("controlled-outage", response.Deserialize<JsonElement>().GetProperty("error").GetString());
        Assert.Equal(WebEnvironmentEmulation.ProviderId, response.Headers["X-Emulation-Provider"]);
    }

    [Fact]
    public async Task Host_exposes_a_deterministic_health_response_over_http()
    {
        using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/health");

        Assert.Equal(System.Net.HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal("ok", document.RootElement.GetProperty("status").GetString());
        Assert.Equal("WebApp", document.RootElement.GetProperty("host").GetString());
    }

    [Fact]
    public async Task Testing_environment_exposes_explicit_non_production_http_emulator()
    {
        using var factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder => builder.UseEnvironment("Testing"));
        using var client = factory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Post, "/__emulation/echo?scenario=smoke&repeat=1");
        request.Headers.Add("X-Test-Contract", "present");

        using var response = await client.SendAsync(request);

        Assert.Equal(System.Net.HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var root = document.RootElement;
        Assert.Equal(WebEnvironmentEmulation.ProviderId, root.GetProperty("provider").GetString());
        Assert.Equal("non-production-emulation", root.GetProperty("mode").GetString());
        Assert.Equal("POST", root.GetProperty("method").GetString());
        Assert.Equal("/__emulation/echo", root.GetProperty("path").GetString());
        Assert.Equal("smoke", root.GetProperty("query").GetProperty("scenario").GetString());
        Assert.Contains("X-Test-Contract", root.GetProperty("headerNames").EnumerateArray()
            .Select(value => value.GetString()));
    }

    [Fact]
    public async Task Testing_environment_emulates_a_restricted_cookie_round_trip()
    {
        using var factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder => builder.UseEnvironment("Testing"));
        using var client = factory.CreateClient();

        using var setResponse = await client.GetAsync("/__emulation/cookie?operation=set");
        Assert.Equal(System.Net.HttpStatusCode.OK, setResponse.StatusCode);
        var setCookie = Assert.Single(setResponse.Headers.GetValues("Set-Cookie"));
        Assert.Contains($"{WebEnvironmentEmulation.SessionCookieName}=", setCookie);
        Assert.Contains("httponly", setCookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("samesite=strict", setCookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("path=/__emulation", setCookie, StringComparison.OrdinalIgnoreCase);

        var cookiePair = setCookie.Split(';', 2)[0];
        using var readRequest = new HttpRequestMessage(HttpMethod.Get, "/__emulation/cookie?operation=read");
        readRequest.Headers.Add("Cookie", cookiePair);
        using var readResponse = await client.SendAsync(readRequest);
        using var readDocument = JsonDocument.Parse(await readResponse.Content.ReadAsStringAsync());
        Assert.True(readDocument.RootElement.GetProperty("cookiePresent").GetBoolean());
        Assert.Equal("read", readDocument.RootElement.GetProperty("operation").GetString());
        Assert.False(readDocument.RootElement.TryGetProperty("cookieValue", out _));

        using var clearResponse = await client.GetAsync("/__emulation/cookie?operation=clear");
        Assert.Equal(System.Net.HttpStatusCode.OK, clearResponse.StatusCode);
        var clearCookie = Assert.Single(clearResponse.Headers.GetValues("Set-Cookie"));
        Assert.Contains("expires=", clearCookie, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Testing_environment_rejects_unknown_cookie_emulation_operations()
    {
        using var factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder => builder.UseEnvironment("Testing"));
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/__emulation/cookie?operation=impersonate");

        Assert.Equal(System.Net.HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Production_environment_does_not_register_the_emulation_endpoint()
    {
        using var factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder => builder.UseEnvironment("Production"));
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/__emulation/echo");

        Assert.Equal(System.Net.HttpStatusCode.NotFound, response.StatusCode);
    }

    private sealed class DeterministicRestTransport(RestResponse response) : IRestTransport
    {
        public RestRequest? LastRequest { get; private set; }

        public Task<RestResponse> SendAsync(
            RestRequest request,
            CancellationToken cancellationToken = default)
        {
            LastRequest = request;
            return Task.FromResult(response);
        }
    }

    [Fact]
    public void Startup_runtime_composes_the_moniker_through_fsm_cos()
    {
        var runtime = new WebAppCosRuntime(new WebAppMicroBundleCatalog());

        Assert.Equal(WebAppCosRuntime.RuntimeId, runtime.Assembly.RuntimeId);
        Assert.Single(runtime.Assembly.Bundles);
        Assert.True(runtime.Assembly.TryGetBundle<WebAppMonikerMicroBundle>(
            WebAppMonikerMicroBundle.BundleId,
            out var moniker));
        Assert.Same(runtime.Moniker, moniker);
        Assert.NotNull(moniker!.Root);
    }

    [Fact]
    public void Moniker_contains_the_three_expected_word_rows()
    {
        var runtime = new WebAppCosRuntime(new WebAppMicroBundleCatalog());

        var root = runtime.Moniker.Root!;
        var moniker = root.Find("moniker");

        Assert.Equal(3, moniker.Children.Count);
        Assert.Equal("moniker-line-the", moniker.Children[0].Id);
        Assert.Equal("moniker-line-singularity", moniker.Children[1].Id);
        Assert.Equal("moniker-line-workshop", moniker.Children[2].Id);
    }

    [Fact]
    public void Experience_preallocates_independent_living_actor_contexts()
    {
        using var experience = new WebAppExperienceRuntime();

        Assert.Equal(100, experience.Actors.Count);
        Assert.All(experience.Actors, actor => Assert.False(actor.Active));
        Assert.Equal("Gateway", experience.CurrentState);
    }

    [Fact]
    public void Enter_starts_the_fsm_driven_living_experience()
    {
        using var experience = new WebAppExperienceRuntime();

        experience.RequestEnter();

        Assert.True(experience.EnterRequested);
        // Root activation and population accounting are separate heartbeat updates.
        // Wait for the complete observable invariant rather than sampling between them.
        Assert.True(SpinWait.SpinUntil(
            () => experience.Actors[0].Active && experience.Population >= 1,
            TimeSpan.FromSeconds(1)));
        Assert.True(experience.Actors[0].IsRoot);
        Assert.InRange(experience.Population, 1, experience.Actors.Count);
    }
}
