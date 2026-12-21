using NerdsHubAPI.Models;

namespace NerdsHubAPI.Interfaces
{
    public interface IChannelCleanupService
    {
        Task DeleteChannelMediaAsync(Channel channel);
    }
}