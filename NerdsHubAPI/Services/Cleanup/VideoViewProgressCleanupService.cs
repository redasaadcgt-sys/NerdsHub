
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Data;

namespace NerdsHubAPI.Services.Cleanup
{
    public class VideoViewProgressCleanupService : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<VideoViewProgressCleanupService> _logger;

        public VideoViewProgressCleanupService(
            IServiceScopeFactory scopeFactory,
            ILogger<VideoViewProgressCleanupService> logger)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(
            CancellationToken stoppingToken)
        {
            using var timer = new PeriodicTimer(TimeSpan.FromHours(24));

            // Run cleanup when the API starts.
            do
            {
                try
                {
                    using var scope = _scopeFactory.CreateScope();

                    var context = scope.ServiceProvider
                        .GetRequiredService<AppDbContext>();

                    var cutoff = DateTime.UtcNow.AddHours(-24);

                    var deletedCount = await context.VideoViewProgresses
                        .Where(p => p.LastUpdatedAt < cutoff)
                        .ExecuteDeleteAsync(stoppingToken);

                    _logger.LogInformation(
                        "Video progress cleanup deleted {Count} expired records.",
                        deletedCount);
                }
                catch (OperationCanceledException)
                    when (stoppingToken.IsCancellationRequested)
                {
                    break;
                }
                catch (Exception ex)
                {
                    _logger.LogError(
                        ex,
                        "Error cleaning up expired video progress records.");
                }
            }
            while (await timer.WaitForNextTickAsync(stoppingToken));
        }
    }
}
