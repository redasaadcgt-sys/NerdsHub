namespace NerdsHubAPI.Validators
{
    public static class ImageFileValidator
    {
        private const long MaxFileSize = 5 * 1024 * 1024;

        private static readonly Dictionary<string, string> AllowedTypes = new()
        {
            { "image/jpeg", ".jpg" },
            { "image/png", ".png" },
            { "image/webp", ".webp" }
        };

        public static string? Validate(IFormFile? file)
        {
            if (file == null)
                return null;

            if (file.Length == 0)
                return "Image file cannot be empty.";

            if (file.Length > MaxFileSize)
                return "Image size cannot exceed 5 MB.";

            if (!AllowedTypes.ContainsKey(file.ContentType))
                return "Only JPG, PNG, and WEBP images are allowed.";

            return null;
        }

        public static string? GetExtension(string contentType)
        {
            return AllowedTypes.TryGetValue(contentType, out var extension)
                ? extension
                : null;
        }
    }
}