namespace NerdsHubAPI.DTOs.VideoViewProgress
{
    public class UpdateVideoViewProgressDto
    {
        public Guid SessionId { get; set; }
        public double CurrentTime { get; set; }
    }
}