using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Data;
using NerdsHubAPI.Models;
using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Services;

public class PolicyService : IPolicyService
{
    private readonly AppDbContext _context;

    public PolicyService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<bool> CanViewChannel(int channelId, int? userId)
    {
        return await _context.Channels.AnyAsync(c =>
            c.Id == channelId &&
            (c.IsPublic || (userId.HasValue && c.UserId == userId.Value)));
    }
    public async Task<bool> CanEditChannel(int channelId, int userId)
    {
        return await _context.Channels.AnyAsync(c =>
            c.Id == channelId &&
            c.UserId == userId);
    }

    public async Task<bool> CanViewVideo(int videoId, int? userId)
    {
        return await _context.Videos.AnyAsync(v =>
            v.Id == videoId &&
            v.Storage != null &&
            v.Storage.Status == "Ready" &&
            (
                (v.IsPublic && v.Channel.IsPublic) ||
                (userId.HasValue && v.Channel.UserId == userId.Value)
            ));
    }
    public async Task<bool> CanManageVideo(int videoId, int userId)
    {
        return await _context.Videos.AnyAsync(v =>
            v.Id == videoId &&
            v.Storage != null &&
            v.Storage.Status == "Ready" &&
            v.Channel.UserId == userId);
    }

    // React: Viewable videos, except the video owner's own videos.
    public async Task<bool> CanReactToVideo(int videoId, int? userId)
    {
        return userId.HasValue &&
               await _context.Videos.AnyAsync(v =>
                   v.Id == videoId &&
                   v.Storage != null &&
                   v.Storage.Status == "Ready" &&
                   v.Channel.UserId != userId.Value &&
                   v.IsPublic &&
                   v.Channel.IsPublic);
    }

    // Add: Public video/channel with comments enabled, or video owner.
    // Edit: Own comment, with the same permissions as adding.
    // Delete: Own comments on public videos, or any comment as video owner.
    // React: Other users' comments on public videos/channels, or as video owner.
    public async Task<bool> CanComment(int videoId, int? userId)
    {
        return userId.HasValue &&
               await _context.Videos.AnyAsync(v =>
                   v.Id == videoId &&
                   (
                       // Channel owner can always comment
                       v.Channel.UserId == userId.Value ||

                       // Other users need comments enabled and public access
                       (
                           v.Channel.AllowComments &&
                           v.IsPublic &&
                           v.Channel.IsPublic
                       )
                   ));
    }
    public async Task<bool> CanEditComment(int commentId, int userId)
    {
        var comment = await _context.Comments
            .Where(c => c.Id == commentId)
            .Select(c => new { c.VideoId, c.UserId })
            .FirstOrDefaultAsync();

        return comment != null &&
               comment.UserId == userId &&
               await CanComment(comment.VideoId, userId);
    }
    public async Task<bool> CanDeleteComment(int commentId, int userId)
    {
        return await _context.Comments.AnyAsync(c =>
            c.Id == commentId &&
            (
                c.UserId == userId ||
                c.Video.Channel.UserId == userId
            ) &&
            (
                (c.Video.IsPublic && c.Video.Channel.IsPublic) ||
                c.Video.Channel.UserId == userId
            ));
    }
    public async Task<bool> CanReactToComment(int commentId, int? userId)
    {
        return await _context.Comments.AnyAsync(c =>
            c.Id == commentId &&
            userId.HasValue &&
            c.UserId != userId.Value &&
            (
                (c.Video.IsPublic && c.Video.Channel.IsPublic) ||
                c.Video.Channel.UserId == userId.Value
            ));
    }
    

    public IQueryable<Video> GetViewableVideos(int? userId)
    {
        return _context.Videos.Where(v =>
            v.Storage != null &&
            v.Storage.Status == "Ready" &&
            (
                (v.IsPublic && v.Channel.IsPublic) ||
                (userId.HasValue && v.Channel.UserId == userId.Value)
            ));
    }
    public IQueryable<Channel> GetViewableChannels(int? userId)
    {
        return _context.Channels.Where(c =>
            c.IsPublic ||
            (userId.HasValue && c.UserId == userId.Value)
        );
    }
}