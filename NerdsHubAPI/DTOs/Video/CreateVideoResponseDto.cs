namespace NerdsHubAPI.DTOs.Video
{
    public class CreateVideoResponseDto
    {
        public VideoResponseDto Video { get; set; } = null!;
        public string UploadUrl { get; set; } = string.Empty;
        public string UploadId { get; set; } = string.Empty;
    }
}