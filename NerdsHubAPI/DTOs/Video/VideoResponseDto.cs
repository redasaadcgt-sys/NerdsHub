using NerdsHubAPI.Models;

public class VideoResponseDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ThumbnailUrl { get; set; }
    public long Views { get; set; }
    public double? Duration { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool IsPublic { get; set; }
    public bool AllowComments { get; set; }
    public int CommentCount { get; set; }

    public int LikeCount { get; set; }
    public int DislikeCount { get; set; }
    public ReactionType? UserReaction { get; set; }

    public int ChannelId { get; set; }
    public int VideoOwnerId { get; set; }

    public string ChannelName { get; set; } = string.Empty;
    public string? ChannelAvatar { get; set; }

    public string Status { get; set; } = "Unknown";
    public string? Provider { get; set; }
    public string? PlaybackId { get; set; }
}