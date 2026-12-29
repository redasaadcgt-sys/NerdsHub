namespace NerdsHubAPI.Services.Interfaces;

public interface IProfanityFilterService
{
    Task InitializeAsync();
    bool ContainsProfanity(string text);
}