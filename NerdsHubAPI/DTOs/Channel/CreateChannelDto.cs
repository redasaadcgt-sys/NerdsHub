using System.ComponentModel.DataAnnotations;

namespace NerdsHubAPI.DTOs.Channel
{
    public class CreateChannelDto
    {
        [Required(ErrorMessage = "Channel name is required.")]
        [StringLength(100, MinimumLength = 3, ErrorMessage = "Channel name must be between 3 and 100 characters.")]
        public string ChannelName { get; set; } = string.Empty;


        [StringLength(1000, ErrorMessage = "Description cannot exceed 1000 characters.")]
        public string? Description { get; set; }


        public IFormFile? Avatar { get; set; }

        public IFormFile? Banner { get; set; }


        public bool IsPublic { get; set; } = true;


        public bool AllowComments { get; set; } = true;
    }
}
