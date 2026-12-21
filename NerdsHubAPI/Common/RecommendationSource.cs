namespace NerdsHubAPI.Common
{
    public class RecommendationSource
    {
        public string Name { get; set; } = string.Empty;
        public int Percentage { get; set; }
        public DateTime? ReactionSince { get; set; }
        public DateTime? WatchedSince { get; set; }
        public DateTime? CreatedSince { get; set; }
        public int? ChannelId { get; set; }
    }

}