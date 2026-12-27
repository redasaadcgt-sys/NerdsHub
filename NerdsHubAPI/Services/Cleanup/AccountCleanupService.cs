
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Data;
using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Services.Cleanup
{
    public class AccountCleanupService : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<AccountCleanupService> _logger;

        public AccountCleanupService(
            IServiceScopeFactory scopeFactory,
            ILogger<AccountCleanupService> logger)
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

                    var accountDeletionService = scope.ServiceProvider
                        .GetRequiredService<IAccountDeletionService>();

                    var cutoff = DateTime.UtcNow.AddYears(-2);

                    var inactiveUserIds = await context.Users
                        .Where(u => (u.LastActive ?? u.CreatedAt) <= cutoff)
                        .Select(u => u.Id)
                        .ToListAsync(stoppingToken);

                    foreach (var userId in inactiveUserIds)
                    {
                        stoppingToken.ThrowIfCancellationRequested();

                        try
                        {
                            await accountDeletionService.DeleteAccountAsync(userId);

                            _logger.LogInformation(
                                "Deleted inactive account {UserId}.",
                                userId);
                        }
                        catch (Exception ex)
                        {
                            _logger.LogError(
                                ex,
                                "Failed to delete inactive account {UserId}.",
                                userId);
                        }
                    }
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
                        "Error cleaning up inactive accounts.");
                }
            }
            while (await timer.WaitForNextTickAsync(stoppingToken));
        }
    }
}
