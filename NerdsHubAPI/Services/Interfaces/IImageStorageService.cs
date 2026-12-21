
namespace NerdsHubAPI.Services.Interfaces
{
    public enum ImageStorageLocation
    {
        ChannelAvatar,
        ChannelBanner,
        VideoThumbnail
    }

    public interface IImageStorageService
    {
        Task<string?> SaveAsync(
            IFormFile? file,
            ImageStorageLocation location
        );

        Task DeleteAsync(string? imageUrl);
    }
}
