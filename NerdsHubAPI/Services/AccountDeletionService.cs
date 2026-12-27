using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Data;
using NerdsHubAPI.Interfaces;
using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Services
{
    public class AccountDeletionService : IAccountDeletionService
    {
        private readonly AppDbContext _context;
        private readonly IChannelDeletionService _channelDeletionService;

        public AccountDeletionService(
            AppDbContext context,
            IChannelDeletionService channelDeletionService)
        {
            _context = context;
            _channelDeletionService = channelDeletionService;
        }

        public async Task<bool> DeleteAccountAsync(int userId)
        {
            var user = await _context.Users
                .Include(u => u.Channel)
                    .ThenInclude(c => c!.Videos)
                        .ThenInclude(v => v.Storage)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
                return false;

            // Delete channel images, video thumbnails, and Mux assets.
            if (user.Channel != null)
            {
                await _channelDeletionService.DeleteChannelMediaAsync(user.Channel);
            }

            // Delete user and related database records through cascade.
            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}