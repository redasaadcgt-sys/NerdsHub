
using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Services.Profanity.Providers
{
    public class TextFileProfanityWordProvider : IProfanityWordProvider
    {
        private readonly IWebHostEnvironment _environment;

        public TextFileProfanityWordProvider(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        public async Task<HashSet<string>> GetWordsAsync()
        {
            var path = Path.Combine(
                _environment.ContentRootPath,
                "Data",
                "Profanity",
                "words-en.txt");

            var lines = await File.ReadAllLinesAsync(path);

            var words = lines
                .SelectMany(line => line.Split(
                    new[] { ' ', '\t', '\r', '\n' },
                    StringSplitOptions.RemoveEmptyEntries))
                .Select(word => word.Trim());

            return new HashSet<string>(
                words,
                StringComparer.OrdinalIgnoreCase);
        }
    }
}
