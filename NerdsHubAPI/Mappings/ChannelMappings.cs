using System.Linq.Expressions;
using NerdsHubAPI.Models;
using NerdsHubAPI.DTOs.Channel;

public static class ChannelMappings
{
    public static Expression<Func<Channel, ChannelResponseDto>> ToResponse()
    {
        return c => new ChannelResponseDto
        {
            Id = c.Id,
            ChannelName = c.ChannelName,
            Description = c.Description,
            AvatarUrl = c.AvatarUrl,
            BannerUrl = c.BannerUrl,
            IsPublic = c.IsPublic,
            AllowComments = c.AllowComments,
            CreatedAt = c.CreatedAt,
            UserId = c.UserId
        };
    }
}