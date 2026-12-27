namespace NerdsHubAPI.Services.Interfaces
{
    public interface IAccountDeletionService
    {
        Task<bool> DeleteAccountAsync(int userId);
    }
}