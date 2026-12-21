using System.ComponentModel.DataAnnotations;

namespace NerdsHubAPI.DTOs
{
    public class CreateCommentDto
    {
        [Required(ErrorMessage = "Video id is required.")]
        [Range(1, int.MaxValue, ErrorMessage = "Video id must be valid.")]
        public int VideoId { get; set; }

        [Required(ErrorMessage = "Text is required.")]
        [StringLength(1000, MinimumLength = 1, ErrorMessage = "Text must be between 1 and 1000 characters.")]
        public string Text { get; set; } = string.Empty;
    }
}