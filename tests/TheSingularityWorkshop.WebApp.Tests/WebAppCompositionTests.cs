using System.Threading;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Hosting;
using TheSingularityWorkshop.WebApp.Infrastructure;
using Xunit;

namespace TheSingularityWorkshop.WebApp.Tests;

public sealed class WebAppCompositionTests
{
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
    public async Task Production_environment_does_not_register_the_emulation_endpoint()
    {
        using var factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder => builder.UseEnvironment("Production"));
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/__emulation/echo");

        Assert.Equal(System.Net.HttpStatusCode.NotFound, response.StatusCode);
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
        Assert.True(SpinWait.SpinUntil(() => experience.Actors[0].Active, TimeSpan.FromSeconds(1)));
        Assert.True(experience.Actors[0].IsRoot);
        // The background FSM heartbeat may already have advanced reproduction by the time
        // the root-activation spin wait completes; assert the invariant, not a timing snapshot.
        Assert.InRange(experience.Population, 1, experience.Actors.Count);
    }
}
