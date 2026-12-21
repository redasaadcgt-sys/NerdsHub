namespace NerdsHubAPI.Models
{
    public class VideoViewProgress
    {
        public int Id { get; set; }

        public Guid SessionId { get; set; } = Guid.NewGuid();

        public int? UserId { get; set; }
        public User? User { get; set; }

        public int VideoId { get; set; }
        public Video Video { get; set; } = null!;

        public double WatchedSeconds { get; set; }

        public double LastPlaybackPosition { get; set; }

        public DateTime LastUpdatedAt { get; set; }

        public bool IsCounted { get; set; }
    }
}