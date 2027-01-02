
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Data;
using NerdsHubAPI.DTOs.VideoViewProgress;
using NerdsHubAPI.Models;
using NerdsHubAPI.Services.Interfaces;
using System.Data;



namespace NerdsHubAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class VideoWatchController : BaseController
    {
        private readonly AppDbContext _context;
        private readonly IPolicyService _policyService;

        public VideoWatchController(
            AppDbContext context,
            IPolicyService policyService)
        {
            _context = context;
            _policyService = policyService;
        }

        // POST: api/VideoWatch/{id}/view-progress/start
        [AllowAnonymous]
        [EnableRateLimiting("Playback")]
        [HttpPost("{id:int}/view-progress/start")]
        public async Task<IActionResult> StartVideoViewProgress(int id)
        {
            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;

            if (!await _policyService.CanViewVideo(id, userId))
                return NotFound("Video not found.");

            var video = await _context.Videos
                .Include(v => v.Channel)
                .FirstOrDefaultAsync(v => v.Id == id);

            if (video == null)
                return NotFound("Video not found.");

            // Don't count the owner's own views.
            if (userId.HasValue && video.Channel.UserId == userId.Value)
            {
                return Ok(new VideoViewProgressResponseDto
                {
                    SessionId = Guid.Empty,
                    IsCounted = true
                });
            }

            var progress = new VideoViewProgress
            {
                SessionId = Guid.NewGuid(),
                UserId = userId,
                VideoId = id,
                WatchedSeconds = 0,
                LastPlaybackPosition = 0,
                LastUpdatedAt = DateTime.UtcNow,
                IsCounted = false
            };

            _context.VideoViewProgresses.Add(progress);
            await _context.SaveChangesAsync();

            return Ok(new VideoViewProgressResponseDto
            {
                SessionId = progress.SessionId,
                IsCounted = false
            });
        }

        // POST: api/VideoWatch/{id}/view-progress/update
        [AllowAnonymous]
        [EnableRateLimiting("Playback")]
        [HttpPost("{id:int}/view-progress/update")]
        public async Task<IActionResult> UpdateVideoViewProgress(int id, [FromBody] UpdateVideoViewProgressDto request)
        {
            if (request.SessionId == Guid.Empty ||
                request.CurrentTime < 0 ||
                double.IsNaN(request.CurrentTime) ||
                double.IsInfinity(request.CurrentTime))
            {
                return BadRequest("Invalid playback progress.");
            }

            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;

            if (!await _policyService.CanViewVideo(id, userId))
                return NotFound("Video not found.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            var progress = await _context.VideoViewProgresses
                .Include(p => p.Video)
                .ThenInclude(v => v.Channel)
                .FirstOrDefaultAsync(p =>
                    p.SessionId == request.SessionId &&
                    p.VideoId == id &&
                    p.UserId == userId);

            if (progress == null)
                return NotFound("Playback session not found.");

            if (progress.IsCounted)
            {
                var currentViews = await _context.Videos
                    .Where(v => v.Id == id)
                    .Select(v => v.Views)
                    .FirstAsync();

                return Ok(new
                {
                    IsCounted = true,
                    WatchedSeconds = progress.WatchedSeconds,
                    Views = currentViews
                });
            }

            var now = DateTime.UtcNow;
            var elapsedSeconds = (now - progress.LastUpdatedAt).TotalSeconds;

            var positionDifference = request.CurrentTime -
                                     progress.LastPlaybackPosition;

            // Reject invalid heartbeat intervals and implausible playback jumps.
            if (elapsedSeconds <= 0 ||
                elapsedSeconds > 10 ||
                positionDifference < 0 ||
                positionDifference > elapsedSeconds + 2)
            {
                progress.LastUpdatedAt = now;
                progress.LastPlaybackPosition = request.CurrentTime;

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    IsCounted = false,
                    WatchedSeconds = progress.WatchedSeconds,
                    Views = progress.Video.Views
                });
            }

            progress.WatchedSeconds += Math.Min(
                positionDifference,
                elapsedSeconds);

            progress.LastPlaybackPosition = request.CurrentTime;
            progress.LastUpdatedAt = now;

            var duration = progress.Video.Duration;

            if (duration <= 0)
                return BadRequest("Invalid video duration.");

            var requiredSeconds = duration > 300
                ? 60
                : duration * 0.10;

            if (progress.WatchedSeconds >= requiredSeconds)
            {
                // Mark this playback session as completed.
                progress.IsCounted = true;

                bool alreadyWatched = false;

                if (userId.HasValue)
                {
                    alreadyWatched = await _context.VideoWatches
                        .AnyAsync(w =>
                            w.UserId == userId.Value &&
                            w.VideoId == id);
                }

                // Only count if this user hasn't watched this video before.
                if (!alreadyWatched &&
                    (!userId.HasValue ||
                     progress.Video.Channel.UserId != userId.Value))
                {
                    await _context.Videos
                        .Where(v => v.Id == id)
                        .ExecuteUpdateAsync(setters => setters
                            .SetProperty(v => v.Views, v => v.Views + 1));

                    if (userId.HasValue)
                    {
                        _context.VideoWatches.Add(new VideoWatch
                        {
                            UserId = userId.Value,
                            VideoId = id,
                            LastWatchedAt = now
                        });
                    }
                }
            }

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            var views = await _context.Videos
                .Where(v => v.Id == id)
                .Select(v => v.Views)
                .FirstAsync();

            return Ok(new
            {
                IsCounted = progress.IsCounted,
                WatchedSeconds = progress.WatchedSeconds,
                Views = views
            });
        }

        // GET: api/VideoWatch
        [EnableRateLimiting("General")]
        [HttpGet]
        public async Task<IActionResult> GetWatchHistory()
        {
            var userId = GetUserId();

            var viewableVideos = _policyService.GetViewableVideos(userId);

            var history = await _context.VideoWatches
                .Where(w => w.UserId == userId)
                .Where(w => viewableVideos.Any(v => v.Id == w.VideoId))
                .OrderByDescending(w => w.LastWatchedAt)
                .Select(w => w.Video)
                .Select(VideoMappings.ToResponse(userId))
                .ToListAsync();

            return Ok(history);
        }
    }
}
