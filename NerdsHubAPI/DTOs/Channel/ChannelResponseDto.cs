namespace NerdsHubAPI.DTOs.Channel
{
    public class ChannelResponseDto
    {
        public int Id { get; set; }
        public string ChannelName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? AvatarUrl { get; set; }
        public string? BannerUrl { get; set; }
        public bool IsPublic { get; set; }
        public bool AllowComments { get; set; }
        public DateTime CreatedAt { get; set; }
        public int UserId { get; set; }
    }
}