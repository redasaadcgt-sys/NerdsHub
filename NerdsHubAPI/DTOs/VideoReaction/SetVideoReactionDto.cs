using System.ComponentModel.DataAnnotations;
using NerdsHubAPI.Models;

namespace NerdsHubAPI.DTOs
{
    public class SetVideoReactionDto
    {
        [Required]
        [EnumDataType(typeof(ReactionType))]
        public ReactionType Type { get; set; }
    }
}