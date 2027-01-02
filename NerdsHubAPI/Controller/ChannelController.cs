using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Controllers;
using NerdsHubAPI.Data;
using NerdsHubAPI.DTOs.Channel;
using NerdsHubAPI.Models;
using NerdsHubAPI.Services.Interfaces;


namespace NerdsHubAPI.Controller
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ChannelController : BaseController
    {
        private readonly AppDbContext _context;
        private readonly IImageStorageService _imageStorage;
        private readonly IPolicyService _policyService;
        private readonly IChannelDeletionService _channelDeletionService;
        private readonly IProfanityFilterService _profanityFilterService;

        public ChannelController(AppDbContext context, IImageStorageService imageStorage, IPolicyService policyService, IChannelDeletionService channelDeletionService, IProfanityFilterService profanityFilterService)
        {
            _context = context;
            _imageStorage = imageStorage;
            _policyService = policyService;
            _channelDeletionService = channelDeletionService;
            _profanityFilterService = profanityFilterService;
        }

        // GET: api/Channel
        [EnableRateLimiting("General")]
        [HttpGet]
        public async Task<IActionResult> GetMyChannel()
        {
            int userId = GetUserId();

            var channel = await _context.Channels
                .Where(c => c.UserId == userId)
                .Select(ChannelMappings.ToResponse())
                .FirstOrDefaultAsync();

            if (channel == null)
            {
                return NotFound(new
                {
                    message = "You don't have a channel yet."
                });
            }

            return Ok(channel);
        }

        // GET: api/Channels/{id}
        [AllowAnonymous]
        [EnableRateLimiting("General")]
        [HttpGet("{id:int}")]
        public async Task<IActionResult> getChannelById(int id)
        {
            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;

            var channel = await _policyService
                .GetViewableChannels(userId)
                .Where(c => c.Id == id)
                .Select(ChannelMappings.ToResponse())
                .FirstOrDefaultAsync();

            if (channel == null)
            {
                return NotFound(new { message = "Channel not found." });
            }

            return Ok(channel);
        }

        // POST: api/Channels
        [EnableRateLimiting("General")]
        [HttpPost]
        public async Task<IActionResult> CreateChannel([FromForm] CreateChannelDto dto)
        {
            int userId = GetUserId();

            // Normalize values
            var channelName = dto.ChannelName.Trim().ToLowerInvariant();

            var description = string.IsNullOrWhiteSpace(dto.Description)
                ? null
                : dto.Description.Trim();

            // Check channel name for profanity
            if (_profanityFilterService.ContainsProfanity(channelName))
            {
                return BadRequest(new
                {
                    message = "Channel name contains inappropriate language."
                });
            }

            // Check description for profanity
            if (!string.IsNullOrWhiteSpace(description) &&
                _profanityFilterService.ContainsProfanity(description))
            {
                return BadRequest(new
                {
                    message = "Channel description contains inappropriate language."
                });
            }

            bool alreadyHasChannel = await _context.Channels
                .AnyAsync(c => c.UserId == userId);

            if (alreadyHasChannel)
            {
                return Conflict(new
                {
                    message = "You already have a channel."
                });
            }

            bool nameExists = await _context.Channels.AnyAsync(c =>
                c.ChannelName == channelName);

            if (nameExists)
            {
                return Conflict(new
                {
                    message = "This channel name is already taken."
                });
            }

            string? avatarUrl = null;
            string? bannerUrl = null;

            try
            {
                // Save avatar
                avatarUrl = await _imageStorage.SaveAsync(
                    dto.Avatar,
                    ImageStorageLocation.ChannelAvatar
                );

                // Save banner
                bannerUrl = await _imageStorage.SaveAsync(
                    dto.Banner,
                    ImageStorageLocation.ChannelBanner
                );

                var channel = new Channel
                {
                    ChannelName = channelName,

                    Description = description,

                    AvatarUrl = avatarUrl,
                    BannerUrl = bannerUrl,

                    IsPublic = dto.IsPublic,
                    AllowComments = dto.AllowComments,
                    CreatedAt = DateTime.UtcNow,
                    UserId = userId
                };

                _context.Channels.Add(channel);
                await _context.SaveChangesAsync();

                var response = await _context.Channels
                    .Where(c => c.Id == channel.Id)
                    .Select(ChannelMappings.ToResponse())
                    .FirstAsync();

                return CreatedAtAction(
                    nameof(getChannelById),
                    new { id = channel.Id },
                    response
                );
            }
            catch (InvalidOperationException ex)
            {
                await _imageStorage.DeleteAsync(avatarUrl);
                await _imageStorage.DeleteAsync(bannerUrl);

                return BadRequest(new { message = ex.Message });
            }
            catch
            {
                await _imageStorage.DeleteAsync(avatarUrl);
                await _imageStorage.DeleteAsync(bannerUrl);

                throw;
            }
        }

        // PATCH: api/Channels/{id}
        [EnableRateLimiting("General")]
        [HttpPatch("{id:int}")]
        public async Task<IActionResult> UpdateChannel(int id, [FromForm] UpdateChannelDto updatedChannel)
        {
            var userId = GetUserId();

            if (!await _policyService.CanEditChannel(id, userId))
                return NotFound();

            var channel = await _context.Channels.FindAsync(id);

            // Normalize values
            var channelName = updatedChannel.ChannelName?.Trim().ToLowerInvariant();

            var description = string.IsNullOrWhiteSpace(updatedChannel.Description)
                ? null
                : updatedChannel.Description.Trim();

            // Check channel name for profanity
            if (channelName != null &&
                _profanityFilterService.ContainsProfanity(channelName))
            {
                return BadRequest(new
                {
                    message = "Channel name contains inappropriate language."
                });
            }

            // Check description for profanity
            if (updatedChannel.Description != null &&
                !string.IsNullOrWhiteSpace(description) &&
                _profanityFilterService.ContainsProfanity(description))
            {
                return BadRequest(new
                {
                    message = "Channel description contains inappropriate language."
                });
            }

            // Update channel name
            if (channelName != null)
            {

                bool nameExists = await _context.Channels.AnyAsync(c =>
                    c.Id != id && c.ChannelName == channelName);

                if (nameExists)
                {
                    return Conflict(new
                    {
                        message = "Channel name already exists."
                    });
                }

                channel.ChannelName = channelName;
            }

            // Update description
            if (updatedChannel.Description != null)
            {
                channel.Description = description;
            }

            // Store old image URLs
            string? oldAvatarUrl = channel.AvatarUrl;
            string? oldBannerUrl = channel.BannerUrl;

            // Track newly uploaded files for cleanup if something fails
            string? newAvatarUrl = null;
            string? newBannerUrl = null;

            try
            {
                // Handle avatar
                if (updatedChannel.RemoveAvatar)
                {
                    channel.AvatarUrl = null;
                }
                else if (updatedChannel.Avatar != null)
                {
                    newAvatarUrl = await _imageStorage.SaveAsync(
                        updatedChannel.Avatar,
                        ImageStorageLocation.ChannelAvatar
                    );

                    channel.AvatarUrl = newAvatarUrl;
                }

                // Handle banner
                if (updatedChannel.RemoveBanner)
                {
                    channel.BannerUrl = null;
                }
                else if (updatedChannel.Banner != null)
                {
                    newBannerUrl = await _imageStorage.SaveAsync(
                        updatedChannel.Banner,
                        ImageStorageLocation.ChannelBanner
                    );

                    channel.BannerUrl = newBannerUrl;
                }

                // Update public status
                if (updatedChannel.IsPublic.HasValue)
                    channel.IsPublic = updatedChannel.IsPublic.Value;

                // Update comments status
                if (updatedChannel.AllowComments.HasValue)
                    channel.AllowComments = updatedChannel.AllowComments.Value;

                // Save database changes
                await _context.SaveChangesAsync();
            }
            catch (InvalidOperationException ex)
            {
                await _imageStorage.DeleteAsync(newAvatarUrl);
                await _imageStorage.DeleteAsync(newBannerUrl);

                return BadRequest(new { message = ex.Message });
            }
            catch
            {
                await _imageStorage.DeleteAsync(newAvatarUrl);
                await _imageStorage.DeleteAsync(newBannerUrl);

                throw;
            }

            // Delete old images only after database update succeeds
            if (updatedChannel.RemoveAvatar || newAvatarUrl != null)
                await _imageStorage.DeleteAsync(oldAvatarUrl);

            if (updatedChannel.RemoveBanner || newBannerUrl != null)
                await _imageStorage.DeleteAsync(oldBannerUrl);

            // Return mapped response
            var response = await _context.Channels
                .Where(c => c.Id == channel.Id)
                .Select(ChannelMappings.ToResponse())
                .FirstAsync();

            return Ok(response);
        }

        // DELETE: api/Channels/{id}
        [EnableRateLimiting("General")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteChannel(int id)
        {
            int userId = GetUserId();

            var channel = await _context.Channels
                .Include(c => c.Videos)
                    .ThenInclude(v => v.Storage)
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (channel == null)
            {
                return NotFound(new
                {
                    message = "Channel not found."
                });
            }

            // Delete channel images, video thumbnails, and Mux assets
            await _channelDeletionService.DeleteChannelMediaAsync(channel);

            // Delete channel and related database records through cascade
            _context.Channels.Remove(channel);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Channel deleted successfully."
            });
        }
    }
}
