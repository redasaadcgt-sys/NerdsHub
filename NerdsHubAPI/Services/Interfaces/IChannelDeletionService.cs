using NerdsHubAPI.Models;

namespace NerdsHubAPI.Interfaces
{
    public interface IChannelDeletionService
    {
        Task DeleteChannelMediaAsync(Channel channel);
    }
}