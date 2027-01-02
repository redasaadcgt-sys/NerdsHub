using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Data;
using NerdsHubAPI.Models;
using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class SubscriptionController : BaseController
    {
        private readonly AppDbContext _context;
        private readonly IPolicyService _policyService;

        public SubscriptionController(
            AppDbContext context,
            IPolicyService policyService)
        {
            _context = context;
            _policyService = policyService;
        }

        // POST: api/subscription/{channelId}
        [EnableRateLimiting("General")]
        [HttpPost("{channelId:int}")]
        public async Task<IActionResult> Subscribe(int channelId)
        {
            var userId = GetUserId();

            var channel = await _context.Channels
                .FirstOrDefaultAsync(c => c.Id == channelId);

            if (channel == null)
                return NotFound("Channel not found.");

            if (channel.UserId == userId)
                return BadRequest("You cannot subscribe to your own channel.");

            if (!await _policyService.CanViewChannel(channelId, userId))
                return Forbid();

            var alreadySubscribed = await _context.Subscriptions
                .AnyAsync(s =>
                    s.UserId == userId &&
                    s.ChannelId == channelId);

            if (alreadySubscribed)
                return Conflict("You are already subscribed to this channel.");

            var subscription = new Subscription
            {
                UserId = userId,
                ChannelId = channelId
            };

            _context.Subscriptions.Add(subscription);
            await _context.SaveChangesAsync();

            return Ok("Successfully subscribed.");
        }

        // DELETE: api/subscription/{channelId}
        [EnableRateLimiting("General")]
        [HttpDelete("{channelId:int}")]
        public async Task<IActionResult> Unsubscribe(int channelId)
        {
            var userId = GetUserId();

            var subscription = await _context.Subscriptions
                .FirstOrDefaultAsync(s =>
                    s.UserId == userId &&
                    s.ChannelId == channelId);

            if (subscription == null)
                return NoContent();

            _context.Subscriptions.Remove(subscription);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // GET: api/subscription/channel/{channelId}/summary
        [AllowAnonymous]
        [EnableRateLimiting("General")]
        [HttpGet("channel/{channelId:int}/summary")]
        public async Task<IActionResult> GetSubscriptionSummary(int channelId)
        {
            var userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : (int?)null;

            if (!await _policyService.CanViewChannel(channelId, userId))
                return NotFound("Channel not found.");

            var subscriberCount = await _context.Subscriptions
                .CountAsync(s => s.ChannelId == channelId);

            var isSubscribed = userId.HasValue &&
                await _context.Subscriptions.AnyAsync(s =>
                    s.UserId == userId.Value &&
                    s.ChannelId == channelId);

            return Ok(new
            {
                subscriberCount,
                isSubscribed
            });
        }

        // GET: api/subscription/my-subscriptions
        [EnableRateLimiting("General")]
        [HttpGet("my-subscriptions")]
        public async Task<IActionResult> GetMySubscriptions()
        {
            var userId = GetUserId();

            var subscriptions = await _policyService
                .GetViewableChannels(userId)
                .Where(c => c.Subscribers.Any(s => s.UserId == userId))
                .OrderByDescending(c => c.Subscribers
                    .Where(s => s.UserId == userId)
                    .Select(s => s.CreatedAt)
                    .FirstOrDefault())
                .Select(ChannelMappings.ToResponse())
                .ToListAsync();

            return Ok(subscriptions);
        }
    }
}
