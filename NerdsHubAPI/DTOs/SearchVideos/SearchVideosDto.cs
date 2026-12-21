using System.ComponentModel.DataAnnotations;

namespace NerdsHubAPI.DTOs
{
    public class SearchVideosDto
    {
        [Required(ErrorMessage = "Search query is required.")]
        [StringLength(100, MinimumLength = 1, ErrorMessage = "Search query cannot exceed 100 characters.")]
        public string Query { get; set; } = string.Empty;
    }
}