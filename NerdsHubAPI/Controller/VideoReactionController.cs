using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Data;
using NerdsHubAPI.DTOs;
using NerdsHubAPI.Models;
using NerdsHubAPI.Services.Interfaces;


namespace NerdsHubAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class VideoReactionController : BaseController
    {
        private readonly AppDbContext _context;
        private readonly IPolicyService _policyService;

        public VideoReactionController(
            AppDbContext context,
            IPolicyService policyService)
        {
            _context = context;
            _policyService = policyService;
        }

        // PUT: api/VideoReaction/{videoId}
        [EnableRateLimiting("General")]
        [HttpPut("{videoId:int}")]
        public async Task<IActionResult> SetReaction(int videoId, [FromBody] SetVideoReactionDto dto)
        {
            var userId = GetUserId();

            if (!Enum.IsDefined(typeof(ReactionType), dto.Type))
                return BadRequest("Invalid reaction type.");

            if (!await _policyService.CanReactToVideo(videoId, userId))
                return NotFound("Video not found or unavailable.");

            var reaction = await _context.VideoReactions
                .FirstOrDefaultAsync(r =>
                    r.UserId == userId &&
                    r.VideoId == videoId);

            if (reaction == null)
            {
                reaction = new VideoReaction
                {
                    UserId = userId,
                    VideoId = videoId,
                    Type = dto.Type
                };

                _context.VideoReactions.Add(reaction);
            }
            else
            {
                reaction.Type = dto.Type;
            }

            await _context.SaveChangesAsync();

            var updatedVideo = await _context.Videos
                .Where(v => v.Id == videoId)
                .Select(VideoMappings.ToResponse(userId))
                .FirstAsync();

            return Ok(updatedVideo);
        }

        // DELETE: api/VideoReaction/{videoId}
        [EnableRateLimiting("General")]
        [HttpDelete("{videoId:int}")]
        public async Task<IActionResult> RemoveReaction(int videoId)
        {
            var userId = GetUserId();

            if (!await _policyService.CanReactToVideo(videoId, userId))
                return NotFound("Video not found or unavailable.");

            var reaction = await _context.VideoReactions
                .FirstOrDefaultAsync(r =>
                    r.UserId == userId &&
                    r.VideoId == videoId);

            if (reaction != null)
            {
                _context.VideoReactions.Remove(reaction);
                await _context.SaveChangesAsync();
            }

            var updatedVideo = await _context.Videos
                .Where(v => v.Id == videoId)
                .Select(VideoMappings.ToResponse(userId))
                .FirstAsync();

            return Ok(updatedVideo);
        }

        // GET: api/VideoReaction/liked
        [EnableRateLimiting("General")]
        [HttpGet("liked")]
        public async Task<IActionResult> GetLikedHistory()
        {
            var userId = GetUserId();

            var viewableVideos = _policyService.GetViewableVideos(userId);

            var likedVideos = await _context.VideoReactions
                .Where(r => r.UserId == userId)
                .Where(r => r.Type == ReactionType.Like)
                .Where(r => viewableVideos.Any(v => v.Id == r.VideoId))
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => r.Video)
                .Select(VideoMappings.ToResponse(userId))
                .ToListAsync();

            return Ok(likedVideos);
        }
    }
}