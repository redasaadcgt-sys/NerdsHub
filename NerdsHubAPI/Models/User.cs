using System.ComponentModel.DataAnnotations;

namespace NerdsHubAPI.Models
{
    public class User
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string Username { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(254)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MaxLength(255)]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string Role { get; set; } = "User";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? LastActive { get; set; }

        public Channel? Channel { get; set; }

        public ICollection<Comment> Comments { get; set; } = new List<Comment>();

        public ICollection<Subscription> Subscriptions { get; set; } = new List<Subscription>();

        public ICollection<VideoViewProgress> VideoViewProgresses { get; set; } = new List<VideoViewProgress>();

        public ICollection<VideoWatch> VideoWatches { get; set; } = new List<VideoWatch>();

        public ICollection<VideoReaction> VideoReactions { get; set; } = new List<VideoReaction>();

        public ICollection<CommentReaction> CommentReactions { get; set; } = new List<CommentReaction>();
    }
}