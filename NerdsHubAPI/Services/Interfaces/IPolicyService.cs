using NerdsHubAPI.Models;

namespace NerdsHubAPI.Services.Interfaces;

public interface IPolicyService
{
    Task<bool> CanViewChannel(int channelId, int? userId);
    Task<bool> CanEditChannel(int channelId, int userId);

    Task<bool> CanViewVideo(int videoId, int? userId);
    Task<bool> CanManageVideo(int videoId, int userId);

    Task<bool> CanReactToVideo(int videoId, int? userId);

    Task<bool> CanComment(int videoId, int? userId);
    Task<bool> CanEditComment(int commentId, int userId);
    Task<bool> CanDeleteComment(int commentId, int userId);
    Task<bool> CanReactToComment(int commentId, int? userId);

    IQueryable<Channel> GetViewableChannels(int? userId);
    IQueryable<Video> GetViewableVideos(int? userId);
}