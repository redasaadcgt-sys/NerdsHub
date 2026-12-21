using NerdsHubAPI.Attributes;
using System.ComponentModel.DataAnnotations;

namespace NerdsHubAPI.DTOs.User;

public class UpdateUserDto
{
    [NotWhitespace(ErrorMessage = "Name cannot contain only whitespace.")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Name must be between 2 and 50 characters.")]
    [RegularExpression(@"^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$", ErrorMessage = "Name can contain only letters, spaces, hyphens, and apostrophes.")]
    public string? Name { get; set; }


    [NotWhitespace(ErrorMessage = "Username cannot contain only whitespace.")]
    [StringLength(20, MinimumLength = 3, ErrorMessage = "Username must be between 3 and 20 characters.")]
    [RegularExpression(@"^[a-zA-Z0-9_]+$", ErrorMessage = "Username can contain only letters, numbers, and underscores.")]
    public string? Username { get; set; }


    [NotWhitespace(ErrorMessage = "Email cannot contain only whitespace.")]
    [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
    [StringLength(254, ErrorMessage = "Email cannot exceed 254 characters.")]
    public string? Email { get; set; }
}