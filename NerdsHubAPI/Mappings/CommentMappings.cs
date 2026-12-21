using System.Linq.Expressions;
using NerdsHubAPI.Models;
using NerdsHubAPI.DTOs;

public static class CommentMappings
{
    public static Expression<Func<Comment, CommentResponseDto>> ToResponse(int? userId = null)
    {
        return c => new CommentResponseDto
        {
            Id = c.Id,
            Text = c.Text,
            CreatedAt = c.CreatedAt,
            VideoId = c.VideoId,

            // Comment author
            UserId = c.UserId,
            Name = c.User.Name,
            Username = c.User.Username,

            // Author channel information
            ChannelId = c.User.Channel != null
                ? c.User.Channel.Id
                : (int?)null,

            ChannelName = c.User.Channel != null
                ? c.User.Channel.ChannelName
                : null,

            ChannelAvatar = c.User.Channel != null
                ? c.User.Channel.AvatarUrl
                : null,

            // Comment reactions
            LikeCount = c.Reactions.Count(
                r => r.Type == ReactionType.Like),

            DislikeCount = c.Reactions.Count(
                r => r.Type == ReactionType.Dislike),

            UserReaction = userId.HasValue
                ? c.Reactions
                    .Where(r => r.UserId == userId.Value)
                    .Select(r => (ReactionType?)r.Type)
                    .FirstOrDefault()
                : null
        };
    }
}