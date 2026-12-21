using System.ComponentModel.DataAnnotations.Schema;

namespace NerdsHubAPI.Models
{
    public class VideoReaction
    {
        public int UserId { get; set; }

        [ForeignKey(nameof(UserId))]
        public User User { get; set; } = null!;

        public int VideoId { get; set; }

        [ForeignKey(nameof(VideoId))]
        public Video Video { get; set; } = null!;

        public ReactionType Type { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

}