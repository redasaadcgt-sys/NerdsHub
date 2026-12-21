using System.ComponentModel.DataAnnotations;

namespace NerdsHubAPI.DTOs
{
    public class CreateVideoDto
    {
        [Required(ErrorMessage = "Video title is required.")]
        [StringLength(200, MinimumLength = 3, ErrorMessage = "Video title must be between 3 and 200 characters.")]
        public string Title { get; set; } = string.Empty;

        [MaxLength(1000, ErrorMessage = "Description cannot exceed 1000 characters.")]
        public string? Description { get; set; }

        public IFormFile? Thumbnail { get; set; }

        public bool IsPublic { get; set; } = true;
    }
}