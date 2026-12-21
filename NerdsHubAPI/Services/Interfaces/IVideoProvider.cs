namespace NerdsHubAPI.Services.Interfaces
{
    public interface IVideoProvider
    {
        Task<VideoUploadResult> CreateUploadAsync(bool isPublic);

        Task DeleteAssetAsync(string assetId);

        Task CancelUploadAsync(string uploadId);
    }

    public class VideoUploadResult
    {
        public string UploadId { get; set; } = string.Empty;

        public string UploadUrl { get; set; } = string.Empty;
    }
}