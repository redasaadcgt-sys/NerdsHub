using System.Linq.Expressions;
using NerdsHubAPI.Models;

public static class VideoMappings
{
    public static Expression<Func<Video, VideoResponseDto>> ToResponse(int? userId = null)
    {
        return v => new VideoResponseDto
        {
            Id = v.Id,
            Title = v.Title,
            Description = v.Description,
            ThumbnailUrl = v.ThumbnailUrl,
            Views = v.Views,
            Duration = v.Duration,
            CreatedAt = v.CreatedAt,
            IsPublic = v.IsPublic,
            AllowComments = v.Channel.AllowComments,
            CommentCount = v.Comments.Count(),

            LikeCount = v.Reactions.Count(r => r.Type == ReactionType.Like),
            DislikeCount = v.Reactions.Count(r => r.Type == ReactionType.Dislike),

            UserReaction = userId.HasValue
                ? v.Reactions
                    .Where(r => r.UserId == userId.Value)
                    .Select(r => (ReactionType?)r.Type)
                    .FirstOrDefault()
                : null,

            ChannelId = v.ChannelId,
            VideoOwnerId = v.Channel.UserId,
            ChannelName = v.Channel.ChannelName,
            ChannelAvatar = v.Channel.AvatarUrl,

            Status = v.Storage != null
                ? v.Storage.Status
                : "Unknown",

            Provider = v.Storage != null
                ? v.Storage.Provider
                : null,

            PlaybackId = v.Storage != null
                ? v.Storage.PlaybackId
                : null
        };
    }
}