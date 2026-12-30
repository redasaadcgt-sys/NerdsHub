
using NerdsHubAPI.Services.Interfaces;
using NerdsHubAPI.Services.Profanity;
using Xunit;

namespace NerdsHubApi.Tests.Services;

public class ProfanityFilterServiceTests
{
    private class FakeProfanityWordProvider : IProfanityWordProvider
    {
        public Task<HashSet<string>> GetWordsAsync()
        {
            return Task.FromResult(
                new HashSet<string>(
                    new[]
                    {
                        "badword",
                        "offensiveword",
                    },
                    StringComparer.OrdinalIgnoreCase));
        }
    }

    private async Task<ProfanityFilterService> CreateService()
    {
        var provider = new FakeProfanityWordProvider();
        var service = new ProfanityFilterService(provider);

        await service.InitializeAsync();

        return service;
    }

    [Fact]
    public async Task ContainsProfanity_ShouldReturnTrue_WhenEnglishProfanityExists()
    {
        var service = await CreateService();

        var result = service.ContainsProfanity("This contains badword");

        Assert.True(result);
    }


    [Fact]
    public async Task ContainsProfanity_ShouldIgnoreCase()
    {
        var service = await CreateService();

        var result = service.ContainsProfanity("BADWORD");

        Assert.True(result);
    }

    [Fact]
    public async Task ContainsProfanity_ShouldReturnFalse_WhenTextIsClean()
    {
        var service = await CreateService();

        var result = service.ContainsProfanity("This is clean text");

        Assert.False(result);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("\t")]
    public async Task ContainsProfanity_ShouldReturnFalse_WhenTextIsEmptyOrWhitespace(string text)
    {
        var service = await CreateService();

        var result = service.ContainsProfanity(text);

        Assert.False(result);
    }

    [Fact]
    public async Task ContainsProfanity_ShouldDetectWordAmongMultipleWords()
    {
        var service = await CreateService();

        var result = service.ContainsProfanity("Hello this contains badword today");

        Assert.True(result);
    }

    [Fact]
    public async Task ContainsProfanity_ShouldDetectWordFollowedByPunctuation()
    {
        var service = await CreateService();

        var result = service.ContainsProfanity("This contains badword!");

        Assert.True(result);
    }
}
