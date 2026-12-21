using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NerdsHubAPI.Models
{
    public class Video
    {
        public int Id { get; set; }

        [MaxLength(500)]
        public string? ThumbnailUrl { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string? Description { get; set; }

        public long Views { get; set; } = 0;

        public double? Duration { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public bool IsPublic { get; set; } = true;

        public int ChannelId { get; set; }

        [ForeignKey(nameof(ChannelId))]
        public Channel Channel { get; set; } = null!;

        public VideoStorage? Storage { get; set; }

        public ICollection<Comment> Comments { get; set; } = new List<Comment>();

        public ICollection<VideoViewProgress> ViewProgresses { get; set; } = new List<VideoViewProgress>();

        public ICollection<VideoWatch> Watches { get; set; } = new List<VideoWatch>();

        public ICollection<VideoReaction> Reactions { get; set; } = new List<VideoReaction>();
    }
}