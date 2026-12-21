
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NerdsHubAPI.Models
{
    public class Channel
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string ChannelName { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string? Description { get; set; }

        [MaxLength(500)]
        public string? AvatarUrl { get; set; }

        [MaxLength(500)]
        public string? BannerUrl { get; set; }

        public bool IsPublic { get; set; } = true;

        public bool AllowComments { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public int UserId { get; set; }

        [ForeignKey(nameof(UserId))]
        public User User { get; set; } = null!;

        public ICollection<Video> Videos { get; set; } = new List<Video>();

        public ICollection<Subscription> Subscribers { get; set; } = new List<Subscription>();
    }
}
