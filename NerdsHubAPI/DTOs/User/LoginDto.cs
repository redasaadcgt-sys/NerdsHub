using System.ComponentModel.DataAnnotations;

namespace NerdsHubAPI.DTOs.User
{
    public class LoginDto
    {
        [Required(ErrorMessage = "Username or email is required.")]
        [StringLength(254, MinimumLength = 3, ErrorMessage = "Username or email must be between 3 and 254 characters.")]
        public string Identifier { get; set; } = string.Empty;


        [Required(ErrorMessage = "Password is required.")]
        [StringLength(128, MinimumLength = 8, ErrorMessage = "Password must be between 8 and 128 characters.")]
        public string Password { get; set; } = string.Empty;

        public bool RememberMe { get; set; }
    }
}