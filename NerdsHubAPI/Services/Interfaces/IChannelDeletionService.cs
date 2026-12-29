using NerdsHubAPI.Models;

namespace NerdsHubAPI.Services.Interfaces;

public interface IChannelDeletionService
{
    Task DeleteChannelMediaAsync(Channel channel);
}