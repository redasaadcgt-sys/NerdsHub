using NerdsHubAPI.Models;

namespace NerdsHubAPI.DTOs
{
    public class CommentResponseDto
    {
        public int Id { get; set; }
        public string Text { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public int VideoId { get; set; }

        // Comment author
        public int UserId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;

        // Author channel information
        public int? ChannelId { get; set; }
        public string? ChannelName { get; set; }
        public string? ChannelAvatar { get; set; }

        // Comment reactions
        public int LikeCount { get; set; }
        public int DislikeCount { get; set; }
        public ReactionType? UserReaction { get; set; }
    }
}