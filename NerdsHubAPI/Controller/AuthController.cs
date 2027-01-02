using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Controllers;
using NerdsHubAPI.Data;


[Route("api/auth")]
[ApiController]
[Authorize]
public class AuthController : BaseController
{
    private readonly AppDbContext _context;

    public AuthController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/auth/me
    [EnableRateLimiting("General")]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var userId = GetUserId();

        var user = await _context.Users
            .Where(u => u.Id == userId)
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