using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Models;
using NerdsHubAPI.Data;
using NerdsHubAPI.Common;
using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Services;

public class RecommendationService : IRecommendationService
{
    private readonly AppDbContext _context;

    public RecommendationService(AppDbContext context)
    {
        _context = context;
    }

    private async Task<List<VideoResponseDto>> GetRandomVideosAsync(IQueryable<Video> eligibleVideos, int limit, DateTime? createdSince, int? userId, List<int> selectedIds)
    {
        if (limit <= 0)
            return new List<VideoResponseDto>();

        var videos = await ApplyCreatedSince(eligibleVideos, createdSince)
            .Where(v => !selectedIds.Contains(v.Id))
            .OrderBy(v => Guid.NewGuid())
            .Take(limit)
            .Select(VideoMappings.ToResponse(userId))
            .ToListAsync();

        selectedIds.AddRange(videos.Select(v => v.Id));

        return videos;
    }

    private async Task<List<VideoResponseDto>> GetNewestVideosAsync(IQueryable<Video> eligibleVideos, int limit, int? userId, List<int> selectedIds)
    {
        if (limit <= 0)
            return new List<VideoResponseDto>();

        var videos = await eligibleVideos
            .Where(v => !selectedIds.Contains(v.Id))
            .OrderByDescending(v => v.CreatedAt)
            .Take(limit)
            .Select(VideoMappings.ToResponse(userId))
            .ToListAsync();

        selectedIds.AddRange(videos.Select(v => v.Id));

        return videos;
    }

    private async Task<List<VideoResponseDto>> GetReactionRankedVideosAsync(IQueryable<Video> eligibleVideos, int limit, DateTime reactionSince, DateTime? createdSince, int? userId, List<int> selectedIds)
    {

        if (limit <= 0)
            return new List<VideoResponseDto>();

        // Count recent likes and dislikes for each video
        var reactionScores = _context.VideoReactions
            .Where(r => r.CreatedAt >= reactionSince)
            .GroupBy(r => r.VideoId)
            .Select(g => new
            {
                VideoId = g.Key,
                Likes = g.Count(r => r.Type == ReactionType.Like),
                Dislikes = g.Count(r => r.Type == ReactionType.Dislike)
            });

        // Rank videos by their recent reaction scores
        var reactionVideos = await (
            from video in ApplyCreatedSince(eligibleVideos, createdSince)
            join reaction in reactionScores
                on video.Id equals reaction.VideoId
            where !selectedIds.Contains(video.Id)
            orderby
                (reaction.Likes - reaction.Dislikes) descending,
                reaction.Likes descending,
                video.CreatedAt descending
            select video
        )
            .Take(limit)
            .Select(VideoMappings.ToResponse(userId))
            .ToListAsync();

        selectedIds.AddRange(reactionVideos.Select(v => v.Id));

        return reactionVideos;
    }

    private async Task<List<VideoResponseDto>> GetMostViewedVideosAsync(IQueryable<Video> eligibleVideos, int limit ,DateTime? createdSince, int? userId, List<int> selectedIds)
    {

        if (limit <= 0)
            return new List<VideoResponseDto>();

        var videos = await ApplyCreatedSince(eligibleVideos, createdSince)
            .Where(v => !selectedIds.Contains(v.Id))
            .OrderByDescending(v => v.Views)
            .ThenByDescending(v => v.CreatedAt)
            .Take(limit)
            .Select(VideoMappings.ToResponse(userId))
            .ToListAsync();

        selectedIds.AddRange(videos.Select(v => v.Id));

        return videos;
    }

    private async Task<List<VideoResponseDto>> GetMostWatchedVideosAsync(IQueryable<Video> eligibleVideos, int limit, DateTime watchedSince, DateTime? createdSince, int? userId, List<int> selectedIds)
    {
        if (limit <= 0)
            return new List<VideoResponseDto>();

        var watchCounts = _context.VideoWatches
            .Where(w => w.LastWatchedAt >= watchedSince)
            .GroupBy(w => w.VideoId)
            .Select(g => new
            {
                VideoId = g.Key,
                WatchCount = g.Count()
            });

        var videos = await (
            from video in ApplyCreatedSince(eligibleVideos, createdSince)
            join watch in watchCounts
                on video.Id equals watch.VideoId
            where !selectedIds.Contains(video.Id)
            orderby watch.WatchCount descending,
                    video.CreatedAt descending
            select video
        )
            .Take(limit)
            .Select(VideoMappings.ToResponse(userId))
            .ToListAsync();

        selectedIds.AddRange(videos.Select(v => v.Id));

        return videos;
    }

    private async Task<List<VideoResponseDto>> GetSameChannelVideosAsync(IQueryable<Video> eligibleVideos, int limit, int channelId, DateTime? createdSince, int? userId, List<int> selectedIds)
    {

        if (limit <= 0)
            return new List<VideoResponseDto>();

        var videos = await ApplyCreatedSince(eligibleVideos, createdSince)
            .Where(v => v.ChannelId == channelId)
            .Where(v => !selectedIds.Contains(v.Id))
            .OrderByDescending(v => v.CreatedAt)
            .Take(limit)
            .Select(VideoMappings.ToResponse(userId))
            .ToListAsync();

        selectedIds.AddRange(videos.Select(v => v.Id));

        return videos;
    }

    private async Task<List<VideoResponseDto>> GetPreviouslyWatchedChannelVideosAsync(IQueryable<Video> eligibleVideos, int limit, DateTime? createdSince, int userId, List<int> selectedIds)
    {
        if (limit <= 0)
            return new List<VideoResponseDto>();

        var watchedChannelIds = _context.VideoWatches
            .Where(w => w.UserId == userId)
            .Select(w => w.Video.ChannelId)
            .Distinct();

        var videos = await ApplyCreatedSince(eligibleVideos, createdSince)
            .Where(v => watchedChannelIds.Contains(v.ChannelId))
            .Where(v => !_context.VideoWatches.Any(w =>
                w.UserId == userId && w.VideoId == v.Id))
            .Where(v => !selectedIds.Contains(v.Id))
            .OrderByDescending(v => v.CreatedAt)
            .Take(limit)
            .Select(VideoMappings.ToResponse(userId))
            .ToListAsync();

        selectedIds.AddRange(videos.Select(v => v.Id));

        return videos;
    }
    
    private async Task<List<VideoResponseDto>> GetSubscribedChannelVideosAsync(IQueryable<Video> eligibleVideos, int limit, DateTime? createdSince, int userId, List<int> selectedIds)
    {

        if (limit <= 0)
            return new List<VideoResponseDto>();

        var subscribedChannelIds = _context.Subscriptions
            .Where(s => s.UserId == userId)
            .Select(s => s.ChannelId);

        var videos = await ApplyCreatedSince(eligibleVideos, createdSince)
            .Where(v => subscribedChannelIds.Contains(v.ChannelId))
            .Where(v => !selectedIds.Contains(v.Id))
            .OrderByDescending(v => v.CreatedAt)
            .Take(limit)
            .Select(VideoMappings.ToResponse(userId))
            .ToListAsync();

        selectedIds.AddRange(videos.Select(v => v.Id));

        return videos;
    }

    private async Task<List<VideoResponseDto>> GetFallbackVideosAsync(IQueryable<Video> eligibleVideos, int limit, int? userId, List<int> selectedIds)
    {
        if (limit <= 0)
            return new List<VideoResponseDto>();

        var videos = await eligibleVideos
            .Where(v => !selectedIds.Contains(v.Id))
            .OrderByDescending(v => v.CreatedAt)
            .Take(limit)
            .Select(VideoMappings.ToResponse(userId))
            .ToListAsync();

        selectedIds.AddRange(videos.Select(v => v.Id));

        return videos;
    }


    private IQueryable<Video> ApplyCreatedSince(IQueryable<Video> videos, DateTime? createdSince)
    {
        if (createdSince.HasValue)
            videos = videos.Where(v => v.CreatedAt >= createdSince.Value);

        return videos;
    }



    public async Task<List<VideoResponseDto>> GetVideosAsync
        (
        IQueryable<Video> eligibleVideos,
        int feedSize,
        int? userId,
        List<RecommendationSource> sources)
    {
        if (sources.Any(s => s.Percentage < 0 || s.Percentage > 100))
            throw new ArgumentOutOfRangeException(nameof(sources));

        if (sources.Sum(s => s.Percentage) > 100)
            throw new ArgumentException("Source percentages cannot exceed 100.");

        if (feedSize < 0)
            throw new ArgumentOutOfRangeException(nameof(feedSize));

        // Exclude the authenticated user's own videos from recommendations
        if (userId.HasValue)
        {
            eligibleVideos = eligibleVideos
                .Where(v => v.Channel.UserId != userId.Value);
        }

        var selectedIds = new List<int>();
        var result = new List<VideoResponseDto>();

        foreach (var source in sources)
        {
            int remaining = feedSize - result.Count;

            if (remaining <= 0)
                break;

            int limit = Math.Min(
                (int)Math.Ceiling(feedSize * source.Percentage / 100.0),
                remaining);

            switch (source.Name)
            {
                case "Newest":
                    var newestVideos = await GetNewestVideosAsync(
                        eligibleVideos,
                        limit,
                        userId,
                        selectedIds);

                    result.AddRange(newestVideos);
                    break;

                case "Random":
                    var randomVideos = await GetRandomVideosAsync(
                        eligibleVideos,
                        limit,
                        source.CreatedSince,
                        userId,
                        selectedIds);

                    result.AddRange(randomVideos);
                    break;

                case "Reactions":
                    var reactionVideos = await GetReactionRankedVideosAsync(
                        eligibleVideos,
                        limit,
                        source.ReactionSince ?? DateTime.UtcNow.AddDays(-7),
                        source.CreatedSince,
                        userId,
                        selectedIds);

                    result.AddRange(reactionVideos);
                    break;

                case "MostViewed":
                    var viewedVideos = await GetMostViewedVideosAsync(
                        eligibleVideos,
                        limit,
                        source.CreatedSince,
                        userId,
                        selectedIds);

                    result.AddRange(viewedVideos);
                    break;

                case "MostWatched":
                    var watchedVideos = await GetMostWatchedVideosAsync(
                        eligibleVideos,
                        limit,
                        source.WatchedSince ?? DateTime.UtcNow.AddDays(-7),
                        source.CreatedSince,
                        userId,
                        selectedIds);

                    result.AddRange(watchedVideos);
                    break;

                case "SameChannel":
                    if (!source.ChannelId.HasValue)
                        throw new ArgumentException("ChannelId is required for SameChannel.");
                    var channelVideos = await GetSameChannelVideosAsync(
                        eligibleVideos,
                        limit,
                        source.ChannelId.Value,
                        source.CreatedSince,
                        userId,
                        selectedIds);

                    result.AddRange(channelVideos);
                    break;

                case "PreviouslyWatchedChannels":
                    if (userId.HasValue)
                    {
                        var watchedChannelVideos = await GetPreviouslyWatchedChannelVideosAsync(
                            eligibleVideos,
                            limit,
                            source.CreatedSince,
                            userId.Value,
                            selectedIds);

                        result.AddRange(watchedChannelVideos);
                    }
                    break;

                case "SubscribedChannels":
                    if (userId.HasValue)
                    {
                        var subscribedVideos = await GetSubscribedChannelVideosAsync(
                            eligibleVideos,
                            limit,
                            source.CreatedSince,
                            userId.Value,
                            selectedIds);

                        result.AddRange(subscribedVideos);
                    }
                    break;
            }
        }
        int fallbackLimit = feedSize - result.Count;

        if (fallbackLimit > 0)
        {
            var fallbackVideos = await GetFallbackVideosAsync(
                eligibleVideos,
                fallbackLimit,
                userId,
                selectedIds);

            result.AddRange(fallbackVideos);
        }


        return result.OrderBy(_ => Random.Shared.Next()).ToList();
    }
}