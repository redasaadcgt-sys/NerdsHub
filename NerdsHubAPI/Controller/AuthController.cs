using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using NerdsHubAPI.Data;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;

    public AuthController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/auth/me
    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userId, out var id))
            return Unauthorized();

        var user = await _context.Users
            .Where(u => u.Id == id)
            .Select(UserMappings.ToResponse())
            .FirstOrDefaultAsync();

        if (user == null)
            return NotFound();

        return Ok(new
        {
            authenticated = true,
            user
        });
    }
}