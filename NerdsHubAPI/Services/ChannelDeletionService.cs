using NerdsHubAPI.Interfaces;
using NerdsHubAPI.Models;
using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Services
{
    public class ChannelDeletionService : IChannelDeletionService
    {
        private readonly IImageStorageService _imageStorage;
        private readonly IVideoProvider _videoProvider;

        public ChannelDeletionService(
            IImageStorageService imageStorage,
            IVideoProvider videoProvider)
        {
            _imageStorage = imageStorage;
            _videoProvider = videoProvider;
        }

        public async Task DeleteChannelMediaAsync(Channel channel)
        {
            // Delete channel images
            if (!string.IsNullOrWhiteSpace(channel.AvatarUrl))
            {
                await _imageStorage.DeleteAsync(channel.AvatarUrl);
            }

            if (!string.IsNullOrWhiteSpace(channel.BannerUrl))
            {
                await _imageStorage.DeleteAsync(channel.BannerUrl);
            }

            // Delete video thumbnails and Mux assets
            foreach (var video in channel.Videos)
            {
                if (!string.IsNullOrWhiteSpace(video.ThumbnailUrl))
                {
                    await _imageStorage.DeleteAsync(video.ThumbnailUrl);
                }

                if (!string.IsNullOrWhiteSpace(video.Storage?.AssetId))
                {
                    await _videoProvider.DeleteAssetAsync(
                        video.Storage.AssetId
                    );
                }
            }
        }
    }
}