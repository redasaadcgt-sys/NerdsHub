using System.ComponentModel.DataAnnotations.Schema;

namespace NerdsHubAPI.Models
{
    public class VideoWatch
    {
        public int UserId { get; set; }

        [ForeignKey(nameof(UserId))]
        public User User { get; set; } = null!;

        public int VideoId { get; set; }

        [ForeignKey(nameof(VideoId))]
        public Video Video { get; set; } = null!;

        public DateTime LastWatchedAt { get; set; }
    }
}