using NerdsHubAPI.Attributes;
using System.ComponentModel.DataAnnotations;

namespace NerdsHubAPI.DTOs.Channel
{
    public class UpdateChannelDto
    {
        [NotWhitespace(ErrorMessage = "Channel name cannot contain only whitespace.")]
        [StringLength(100, MinimumLength = 3, ErrorMessage = "Channel name must be between 3 and 100 characters.")]
        public string? ChannelName { get; set; }

        [DisplayFormat(ConvertEmptyStringToNull = false)]
        [StringLength(1000, ErrorMessage = "Description cannot exceed 1000 characters.")]
        public string? Description { get; set; }

        public IFormFile? Avatar { get; set; }

        public IFormFile? Banner { get; set; }

        public bool? IsPublic { get; set; }

        public bool? AllowComments { get; set; }

        public bool RemoveAvatar { get; set; } = false;
        public bool RemoveBanner { get; set; } = false;
    }
}
