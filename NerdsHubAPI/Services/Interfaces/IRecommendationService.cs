using NerdsHubAPI.Common;
using NerdsHubAPI.Models;

public interface IRecommendationService
{
    Task<List<VideoResponseDto>> GetVideosAsync(
        IQueryable<Video> eligibleVideos,
        int feedSize,
        int? userId,
        List<RecommendationSource> sources);
}