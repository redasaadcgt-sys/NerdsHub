using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Common;
using NerdsHubAPI.Data;
using NerdsHubAPI.DTOs;
using NerdsHubAPI.DTOs.SuggestionResult;
using NerdsHubAPI.DTOs.Video;
using NerdsHubAPI.Models;
using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class VideoController : BaseController
    {
        private readonly AppDbContext _context;
        private readonly IImageStorageService _imageStorage;
        private readonly IVideoProvider _videoProvider;
        private readonly IPolicyService _policyService;
        private readonly IRecommendationService _recommendationService;
        private readonly IProfanityFilterService _profanityFilterService;


        private const int DiscoverFeedSize = 50;
        private const int TrendingFeedSize = 50;
        private const int RelatedFeedSize = 30;
        private const int TrendingSuggestionsFeedSize = 25;


        public VideoController(AppDbContext context, IImageStorageService imageStorage, IVideoProvider videoProvider, IPolicyService policyService, IRecommendationService recommendationService, IProfanityFilterService profanityFilterService)
        {
            _context = context;
            _imageStorage = imageStorage;
            _videoProvider = videoProvider;
            _policyService = policyService;
            _recommendationService = recommendationService;
            _profanityFilterService = profanityFilterService;
        }

        // POST: api/Video
        [EnableRateLimiting("General")]
        [HttpPost]
        public async Task<IActionResult> CreateVideo([FromForm] CreateVideoDto dto)
        {
            var userId = GetUserId();

            var channel = await _context.Channels
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (channel == null)
                return NotFound("You need to create a channel first.");

            // Normalize values
            var title = dto.Title.Trim();

            var description = string.IsNullOrWhiteSpace(dto.Description)
                ? null
                : dto.Description.Trim();

            // Check title for profanity
            if (_profanityFilterService.ContainsProfanity(title))
            {
                return BadRequest(new
                {
                    message = "Video title contains inappropriate language."
                });
            }

            // Check description for profanity
            if (!string.IsNullOrWhiteSpace(description) &&
                _profanityFilterService.ContainsProfanity(description))
            {
                return BadRequest(new
                {
                    message = "Video description contains inappropriate language."
                });
            }

            string? thumbnailUrl = null;

            try
            {
                // Create a direct upload on Mux
                var upload = await _videoProvider.CreateUploadAsync(dto.IsPublic);

                // Save the optional thumbnail
                if (dto.Thumbnail != null)
                {
                    thumbnailUrl = await _imageStorage.SaveAsync(
                        dto.Thumbnail,
                        ImageStorageLocation.VideoThumbnail
                    );
                }

                // Create the NerdsHub video record
                var video = new Video
                {
                    Title = title,

                    Description = description,

                    ThumbnailUrl = thumbnailUrl,
                    IsPublic = dto.IsPublic,
                    ChannelId = channel.Id,
                    CreatedAt = DateTime.UtcNow,

                    Storage = new VideoStorage
                    {
                        Provider = "Mux",
                        UploadId = upload.UploadId,
                        Status = "Waiting"
                    }
                };

                _context.Videos.Add(video);

                await _context.SaveChangesAsync();

                var videoResponse = VideoMappings.ToResponse(userId).Compile()(video);

                var response = new CreateVideoResponseDto
                {
                    Video = videoResponse,
                    UploadUrl = upload.UploadUrl,
                    UploadId = upload.UploadId
                };

                return Ok(response);
            }
            catch
            {
                if (thumbnailUrl != null)
                {
                    await _imageStorage.DeleteAsync(thumbnailUrl);
                }

                throw;
            }
        }

        // GET: api/Video/{id}
        [AllowAnonymous]
        [EnableRateLimiting("General")]
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetVideo(int id)
        {
            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;

            if (!await _policyService.CanViewVideo(id, userId))
                return NotFound("Video not found.");

            var video = await _context.Videos
                .Where(v => v.Id == id)
                .Select(VideoMappings.ToResponse(userId))
                .FirstOrDefaultAsync();

            if (video == null)
                return NotFound("Video not found.");

            return Ok(video);
        }

        // PATCH: api/Video/{id}/visibility
        [EnableRateLimiting("General")]
        [HttpPatch("{id:int}/visibility")]
        public async Task<IActionResult> UpdateVideoVisibility(int id, [FromBody] UpdateVideoVisibilityDto dto)
        {
            var userId = GetUserId();

            if (!await _policyService.CanManageVideo(id, userId))
                return NotFound("Video not found.");

            var video = await _context.Videos
                .FirstAsync(v => v.Id == id);

            video.IsPublic = dto.IsPublic;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Video visibility updated successfully.",
                videoId = video.Id,
                isPublic = video.IsPublic
            });
        }

        // GET: api/Video/my-videos
        [EnableRateLimiting("General")]
        [HttpGet("my-videos")]
        public async Task<IActionResult> GetMyVideos()
        {
            var userId = GetUserId();

            var channel = await _context.Channels
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (channel == null)
                return NotFound("You don't have a channel yet.");

            var videos = await _context.Videos
                .Where(v => v.ChannelId == channel.Id)
                .OrderByDescending(v => v.CreatedAt)
                .Select(VideoMappings.ToResponse(userId))
                .ToListAsync();

            return Ok(videos);
        }

        //GET /api/Video/channel/{channelId}
        [AllowAnonymous]
        [EnableRateLimiting("General")]
        [HttpGet("channel/{channelId:int}")]
        public async Task<IActionResult> GetChannelVideos(int channelId)
        {
            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;

            if (!await _policyService.CanViewChannel(channelId, userId))
                return NotFound("Channel not found.");

            var videos = await _policyService.GetViewableVideos(userId)
                .Where(v => v.ChannelId == channelId)
                .OrderByDescending(v => v.CreatedAt)
                .Select(VideoMappings.ToResponse(userId))
                .ToListAsync();

            return Ok(videos);
        }

        // GET: api/Video/subscribed
        [EnableRateLimiting("Expensive")]
        [HttpGet("subscribed")]
        public async Task<IActionResult> GetSubscribedVideos()
        {
            int userId = GetUserId();

            // Get IDs of channels the user follows
            var subscribedChannelIds = _context.Subscriptions
                .Where(s => s.UserId == userId)
                .Select(s => s.ChannelId);

            // Get eligible video IDs from subscribed channels
            var eligibleVideoIds = await _policyService
                .GetViewableVideos(userId)
                .Where(v => subscribedChannelIds.Contains(v.ChannelId))
                .Select(v => v.Id)
                .ToListAsync();

            // Randomly select up to 50 videos
            var randomVideoIds = eligibleVideoIds
                .OrderBy(_ => Random.Shared.Next())
                .Take(50)
                .ToList();

            // Retrieve the selected videos using your existing mapping
            var videos = await _policyService
                .GetViewableVideos(userId)
                .Where(v => randomVideoIds.Contains(v.Id))
                .Select(VideoMappings.ToResponse(userId))
                .ToListAsync();

            // Randomize their display order too
            videos = videos
                .OrderBy(_ => Random.Shared.Next())
                .ToList();

            return Ok(videos);
        }

        // GET: api/Video/trending-suggestions
        [AllowAnonymous]
        [EnableRateLimiting("Expensive")]
        [HttpGet("trending-suggestions")]
        public async Task<IActionResult> GetTrendingSuggestions()
        {
            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;

            var eligibleVideos = _policyService.GetViewableVideos(userId);

            var sources = new List<RecommendationSource>
                {
                    new RecommendationSource
                    {
                        Name = "MostWatched",
                        Percentage = 100,
                        WatchedSince = DateTime.UtcNow.AddDays(-7)
                    }
                };

            var videos = await _recommendationService.GetVideosAsync(
                eligibleVideos,
                TrendingSuggestionsFeedSize,
                userId,
                sources);

            var suggestions = videos.Select(v => new SuggestionResultDto
            {
                Id = v.Id,
                Title = v.Title
            });

            return Ok(suggestions);
        }

        // GET: api/Video/search?query=react
        [AllowAnonymous]
        [EnableRateLimiting("Expensive")]
        [HttpGet("search")]
        public async Task<IActionResult> SearchVideos([FromQuery] SearchVideosDto request)
        {
            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;

            string query = request.Query.Trim();

            var videos = await _policyService.GetViewableVideos(userId)
                .Where(v => v.Title.Contains(query))
                .OrderByDescending(v => v.Views)
                .ThenByDescending(v => v.CreatedAt)
                .Take(50)
                .Select(VideoMappings.ToResponse(userId))
                .ToListAsync();

            return Ok(videos);
        }

        // GET: api/Video/discover
        [AllowAnonymous]
        [EnableRateLimiting("Expensive")]
        [HttpGet("discover")]
        public async Task<IActionResult> DiscoverVideos()
        {
            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;


            // Get videos the user can view and that are ready for playback
            var eligibleVideos = _policyService.GetViewableVideos(userId);


            // ANONYMOUS USERS
            if (userId == null)
            {
                var anonymousSources = new List<RecommendationSource>
                    {
                        new RecommendationSource
                        {
                            Name = "Random",
                            Percentage = 100,
                            CreatedSince = DateTime.UtcNow.AddDays(-30)
                        }
                    };

                var anonymousVideos = await _recommendationService.GetVideosAsync(
                    eligibleVideos,
                    DiscoverFeedSize,
                    null,
                    anonymousSources);

                return Ok(anonymousVideos);
            }

            // AUTHENTICATED USERS

            // Get videos the user hasn't watched
            var watchedVideoIds = _context.VideoWatches
                .Where(w => w.UserId == userId.Value)
                .Select(w => w.VideoId);

            var unseenVideos = eligibleVideos
                .Where(v => !watchedVideoIds.Contains(v.Id));

            // Configure recommendation sources
            var sources = new List<RecommendationSource>
                {
                    new RecommendationSource
                    {
                        Name = "SubscribedChannels",
                        Percentage = 25
                    },
                    new RecommendationSource
                    {
                        Name = "MostViewed",
                        Percentage = 25,
                        CreatedSince = DateTime.UtcNow.AddDays(-30)
                    },
                    new RecommendationSource
                    {
                        Name = "MostWatched",
                        Percentage = 20,
                        WatchedSince = DateTime.UtcNow.AddDays(-7)
                    },
                    new RecommendationSource
                    {
                        Name = "Reactions",
                        Percentage = 15,
                        ReactionSince = DateTime.UtcNow.AddDays(-7)
                    },
                    new RecommendationSource
                    {
                        Name = "PreviouslyWatchedChannels",
                        Percentage = 15
                    }
                };

            // Generate recommendations
            var result = await _recommendationService.GetVideosAsync(
                unseenVideos,
                DiscoverFeedSize,
                userId,
                sources);

            // If there aren't enough unseen videos, fill remaining slots
            // with previously watched videos.
            int remaining = DiscoverFeedSize - result.Count;

            if (remaining > 0)
            {
                var selectedIds = result.Select(v => v.Id).ToList();

                var watchedFallbackVideos = await eligibleVideos
                    .Where(v =>
                        watchedVideoIds.Contains(v.Id) &&
                        !selectedIds.Contains(v.Id))
                    .OrderByDescending(v => v.Views)
                    .ThenByDescending(v => v.CreatedAt)
                    .Take(remaining)
                    .Select(VideoMappings.ToResponse(userId))
                    .ToListAsync();

                result.AddRange(watchedFallbackVideos);
            }

            result = result.OrderBy(_ => Random.Shared.Next()).ToList();

            return Ok(result);
        }

        // GET: api/Video/trending
        [AllowAnonymous]
        [EnableRateLimiting("Expensive")]
        [HttpGet("trending")]
        public async Task<IActionResult> GetTrendingVideos()
        {
            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;

            var eligibleVideos = _policyService.GetViewableVideos(userId);

            var sources = new List<RecommendationSource>
                {
                    new RecommendationSource
                    {
                        Name = "MostWatched",
                        Percentage = 50,
                        WatchedSince = DateTime.UtcNow.AddDays(-7)
                    },
                    new RecommendationSource
                    {
                        Name = "MostViewed",
                        Percentage = 26,
                        CreatedSince = DateTime.UtcNow.AddDays(-30)
                    },
                    new RecommendationSource
                    {
                        Name = "Newest",
                        Percentage = 14
                    },
                    new RecommendationSource
                    {
                        Name = "Random",
                        Percentage = 10,
                        CreatedSince = DateTime.UtcNow.AddDays(-30)
                    }
                };

            var result = await _recommendationService.GetVideosAsync(
                eligibleVideos,
                TrendingFeedSize,
                userId,
                sources);

            return Ok(result);
        }

        // GET: api/Video/{id}/related
        [AllowAnonymous]
        [EnableRateLimiting("Expensive")]
        [HttpGet("{id:int}/related")]
        public async Task<IActionResult> GetRelatedVideos(int id)
        {
            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;


            // Make sure the current video is viewable and ready
            if (!await _policyService.CanViewVideo(id, userId))
                return NotFound("Video not found.");

            // Get the current video's channel
            var channelId = await _context.Videos
                .Where(v => v.Id == id)
                .Select(v => v.ChannelId)
                .FirstAsync();

            // Get eligible videos, excluding the current video
            var eligibleVideos = _policyService
                .GetViewableVideos(userId)
                .Where(v => v.Id != id);

            var sources = new List<RecommendationSource>
                {
                    new RecommendationSource
                    {
                        Name = "SameChannel",
                        Percentage = 20,
                        ChannelId = channelId
                    },
                    new RecommendationSource
                    {
                        Name = "Random",
                        Percentage = 80,
                        CreatedSince = DateTime.UtcNow.AddDays(-30)
                    }
                };

            var result = await _recommendationService.GetVideosAsync(
                eligibleVideos,
                RelatedFeedSize,
                userId,
                sources);

            return Ok(result);
        }

        // DELETE: api/Video/{id}
        [EnableRateLimiting("General")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteVideo(int id)
        {
            var userId = GetUserId();

            var video = await _context.Videos
                .Include(v => v.Channel)
                .Include(v => v.Storage)
                .FirstOrDefaultAsync(v => v.Id == id);

            if (video == null)
                return NotFound("Video not found.");

            if (video.Channel.UserId != userId)
                return Forbid();

            // Delete the video from Mux
            if (video.Storage != null)
            {
                if (!string.IsNullOrEmpty(video.Storage.AssetId))
                {
                    await _videoProvider.DeleteAssetAsync(
                        video.Storage.AssetId);
                }
                else if (!string.IsNullOrEmpty(video.Storage.UploadId))
                {
                    await _videoProvider.CancelUploadAsync(
                        video.Storage.UploadId);
                }
            }

            // Delete thumbnail
            if (!string.IsNullOrEmpty(video.ThumbnailUrl))
            {
                await _imageStorage.DeleteAsync(video.ThumbnailUrl);
            }

            // Delete database records
            _context.Videos.Remove(video);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
