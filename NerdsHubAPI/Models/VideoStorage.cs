
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NerdsHubAPI.Models
{
    public class VideoStorage
    {
        public int Id { get; set; }

        public int VideoId { get; set; }

        [ForeignKey(nameof(VideoId))]
        public Video Video { get; set; } = null!;

        [Required]
        [MaxLength(50)]
        public string Provider { get; set; } = string.Empty;

        [MaxLength(200)]
        public string? UploadId { get; set; }

        [MaxLength(200)]
        public string? AssetId { get; set; }

        [MaxLength(200)]
        public string? PlaybackId { get; set; }

        [MaxLength(50)]
        public string Status { get; set; } = "Waiting";
    }
}
