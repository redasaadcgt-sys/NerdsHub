using NerdsHubAPI.Services.Interfaces;
using NerdsHubAPI.Validators;

namespace NerdsHubAPI.Services
{
    public class ImageStorageService : IImageStorageService
    {
        private readonly IWebHostEnvironment _environment;

        public ImageStorageService(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        private (string MainFolder, string SubFolder) GetFolder(
            ImageStorageLocation location)
        {
            return location switch
            {
                ImageStorageLocation.ChannelAvatar =>
                    ("channels", "avatars"),

                ImageStorageLocation.ChannelBanner =>
                    ("channels", "banners"),

                ImageStorageLocation.VideoThumbnail =>
                    ("videos", "thumbnails"),

                _ => throw new InvalidOperationException(
                    "Invalid image storage location."
                )
            };
        }

        public async Task<string?> SaveAsync(IFormFile? file, ImageStorageLocation location)
        {
            if (file == null)
                return null;

            var validationError = ImageFileValidator.Validate(file);

            if (validationError != null)
            {
                throw new InvalidOperationException(validationError);
            }

            var extension = ImageFileValidator.GetExtension(file.ContentType);

            if (extension == null)
            {
                throw new InvalidOperationException(
                    "Unsupported image format."
                );
            }

            var (mainFolder, subFolder) = GetFolder(location);

            var uploadsFolder = Path.Combine(
                _environment.WebRootPath,
                "uploads",
                mainFolder,
                subFolder
            );

            Directory.CreateDirectory(uploadsFolder);

            var fileName = $"{Guid.NewGuid()}{extension}";

            var filePath = Path.Combine(
                uploadsFolder,
                fileName
            );

            await using (var stream = new FileStream(
                filePath,
                FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return $"/uploads/{mainFolder}/{subFolder}/{fileName}";
        }

        public Task DeleteAsync(string? imageUrl)
        {
            if (string.IsNullOrWhiteSpace(imageUrl))
                return Task.CompletedTask;

            const string prefix = "/uploads/";

            if (!imageUrl.StartsWith(
                prefix,
                StringComparison.Ordinal))
            {
                return Task.CompletedTask;
            }

            var relativePath = imageUrl.Substring(prefix.Length);

            var parts = relativePath.Split(
                '/',
                StringSplitOptions.RemoveEmptyEntries
            );

            if (parts.Length != 3)
                return Task.CompletedTask;

            var mainFolder = parts[0];
            var subFolder = parts[1];
            var fileName = parts[2];

            var isValidLocation =
                (mainFolder == "channels" &&
                 (subFolder == "avatars" || subFolder == "banners"))
                ||
                (mainFolder == "videos" &&
                 subFolder == "thumbnails");

            if (!isValidLocation)
                return Task.CompletedTask;

            if (fileName != Path.GetFileName(fileName))
                return Task.CompletedTask;

            var filePath = Path.Combine(
                _environment.WebRootPath,
                "uploads",
                mainFolder,
                subFolder,
                fileName
            );

            if (File.Exists(filePath))
                File.Delete(filePath);

            return Task.CompletedTask;
        }
    }
}