using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Services.Profanity
{
    public class ProfanityFilterService : IProfanityFilterService
    {
        private readonly IProfanityWordProvider _wordProvider;
        private readonly HashSet<string> _profanityWords;

        public ProfanityFilterService(IProfanityWordProvider wordProvider)
        {
            _wordProvider = wordProvider;
            _profanityWords = new HashSet<string>(
                StringComparer.OrdinalIgnoreCase);
        }

        public async Task InitializeAsync()
        {
            var words = await _wordProvider.GetWordsAsync();

            _profanityWords.Clear();

            foreach (var word in words)
            {
                _profanityWords.Add(word);
            }
        }

        public bool ContainsProfanity(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return false;

            var words = text.Split(
                new[] { ' ', '.', ',', '!', '?', ';', ':', '\n', '\r', '\t' },
                StringSplitOptions.RemoveEmptyEntries);

            return words.Any(word => _profanityWords.Contains(word));
        }
    }
}