
using System.Text.Json.Serialization;

namespace NerdsHubAPI.DTOs.Mux
{
    public class MuxWebhookDto
    {
        [JsonPropertyName("type")]
        public string Type { get; set; } = string.Empty;

        [JsonPropertyName("data")]
        public MuxWebhookData? Data { get; set; }
    }

    public class MuxWebhookData
    {
        [JsonPropertyName("id")]
        public string Id { get; set; } = string.Empty;

        [JsonPropertyName("upload_id")]
        public string? UploadId { get; set; }

        [JsonPropertyName("asset_id")]
        public string? AssetId { get; set; }

        [JsonPropertyName("duration")]
        public double? Duration { get; set; }

        [JsonPropertyName("playback_ids")]
        public List<MuxPlaybackId>? PlaybackIds { get; set; }
    }

    public class MuxPlaybackId
    {
        [JsonPropertyName("id")]
        public string Id { get; set; } = string.Empty;

        [JsonPropertyName("policy")]
        public string Policy { get; set; } = string.Empty;
    }
}
