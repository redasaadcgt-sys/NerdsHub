
namespace NerdsHubAPI.Services.Interfaces;

public interface IProfanityWordProvider
{
    Task<HashSet<string>> GetWordsAsync();
}