using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Controllers;
using NerdsHubAPI.Data;
using NerdsHubAPI.DTOs.User;
using NerdsHubAPI.Interfaces;
using NerdsHubAPI.Models;
using NerdsHubAPI.Services;

namespace NerdsHubAPI.Controller
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class UserController : BaseController
    {
        private readonly AppDbContext _context;
        private readonly JwtService _jwtService;
        private readonly IChannelCleanupService _channelCleanupService;

        public UserController(AppDbContext context, JwtService jwtService, IChannelCleanupService channelCleanupService)
        {
            _context = context;
            _jwtService = jwtService;
            _channelCleanupService = channelCleanupService;
        }

        // GET: api/users/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> getUserById(int id)
        {
            int currentUserId = GetUserId();

            if (currentUserId != id)
                return Forbid();

            var user = await _context.Users
                .Where(u => u.Id == id)
                .Select(UserMappings.ToResponse())
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound();

            return Ok(user);
        }

        // POST: api/users
        [HttpPost]
        [AllowAnonymous]
        public async Task<IActionResult> CreateUser([FromBody] RegisterDto request)
        {
            // Normalize values
            request.Name = request.Name.Trim();
            request.Username = request.Username.Trim().ToLowerInvariant();
            request.Email = request.Email.Trim().ToLowerInvariant();

            // Check if email already exists
            var emailExists = await _context.Users
                .AnyAsync(u => u.Email == request.Email);

            if (emailExists)
                return Conflict(new { message = "Email already exists." });

            // Check if username already exists
            var usernameExists = await _context.Users
                .AnyAsync(u => u.Username == request.Username);

            if (usernameExists)
                return Conflict(new { message = "Username already exists." });

            // Create user
            var user = new User
            {
                Name = request.Name,
                Username = request.Username,
                Email = request.Email,
                Role = "User"
            };

            // Hash password
            var hasher = new PasswordHasher<User>();

            user.PasswordHash = hasher.HashPassword(
                user,
                request.Password
            );

            // Save to database
            _context.Users.Add(user);

            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(getUserById),
                new { id = user.Id },
                UserMappings.ToResponse().Compile()(user)
            );
        }

        // POST: api/users/login
        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] LoginDto request)
        {
            if (string.IsNullOrWhiteSpace(request.Identifier) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new
                {
                    message = "Username/email and password are required."
                });
            }

            var identifier = request.Identifier.Trim().ToLowerInvariant();

            var user = await _context.Users.FirstOrDefaultAsync(u =>
                u.Username == identifier ||
                u.Email == identifier
            );

            if (user == null)
            {
                return Unauthorized(new
                {
                    message = "Invalid username/email or password."
                });
            }

            var hasher = new PasswordHasher<User>();

            var result = hasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                request.Password
            );

            if (result == PasswordVerificationResult.Failed)
            {
                return Unauthorized(new
                {
                    message = "Invalid username/email or password."
                });
            }

            // Determine JWT expiration
            var expiration = request.RememberMe
                ? DateTime.UtcNow.AddDays(7)
                : DateTime.UtcNow.AddHours(1);

            // Generate JWT with the selected expiration
            var token = _jwtService.GenerateToken(
                user.Id.ToString(),
                user.Role,
                expiration
            );

            // Configure HTTP-only cookie
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Path = "/"
            };

            // Persistent cookie only when Remember Me is checked
            if (request.RememberMe)
            {
                cookieOptions.Expires = DateTimeOffset.UtcNow.AddDays(7);
            }

            Response.Cookies.Append("token", token, cookieOptions);

            return Ok(new
            {
                message = "Login successful.",
                user = UserMappings.ToResponse().Compile()(user)
            });
        }

        // POST: api/users/logout
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete("token", new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Path = "/"
            });

            return Ok(new
            {
                message = "Logged out successfully."
            });
        }

        // PATCH: api/users/{id}
        [HttpPatch("{id:int}")]
        public async Task<IActionResult> UpdateUser(int id, [FromBody] UpdateUserDto updatedUser)
        {
            int currentUserId = GetUserId();

            if (currentUserId != id)
                return Forbid();

            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound();

            // Update name
            if (!string.IsNullOrWhiteSpace(updatedUser.Name))
                user.Name = updatedUser.Name.Trim();

            // Update username
            if (!string.IsNullOrWhiteSpace(updatedUser.Username))
            {
                var username = updatedUser.Username.Trim().ToLowerInvariant();

                var usernameExists = await _context.Users.AnyAsync(u =>
                    u.Id != id && u.Username == username);

                if (usernameExists)
                    return Conflict(new { message = "Username already exists." });

                user.Username = username;
            }

            // Update email
            if (!string.IsNullOrWhiteSpace(updatedUser.Email))
            {
                var email = updatedUser.Email.Trim().ToLowerInvariant();

                var emailExists = await _context.Users.AnyAsync(u =>
                    u.Id != id && u.Email == email);

                if (emailExists)
                    return Conflict(new { message = "Email already exists." });

                user.Email = email;
            }

            await _context.SaveChangesAsync();

            return Ok(UserMappings.ToResponse().Compile()(user));
        }

        // DELETE: api/users/me
        [HttpDelete("me")]
        public async Task<IActionResult> DeleteMyAccount()
        {
            int id = GetUserId();

            var user = await _context.Users
                .Include(u => u.Channel)
                    .ThenInclude(c => c!.Videos)
                        .ThenInclude(v => v.Storage)
                .FirstOrDefaultAsync(u => u.Id == id);

            if (user == null)
                return NotFound();

            // Delete channel images, video thumbnails, and Mux assets
            if (user.Channel != null)
            {
                await _channelCleanupService.DeleteChannelMediaAsync(user.Channel);
            }

            // Delete user and all related database records through cascade
            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            // Delete authentication cookie
            Response.Cookies.Delete("token", new CookieOptions
            {
                Path = "/",
                Secure = true,
                SameSite = SameSiteMode.None
            });

            return Ok(new
            {
                message = "Account deleted successfully."
            });
        }
    }
}
