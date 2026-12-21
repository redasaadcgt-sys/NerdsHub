using System.Net.Http.Headers;
using System.Text;
using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Services.VideoProviders
{
    public class MuxVideoProvider : IVideoProvider
    {
        private readonly HttpClient _httpClient;
        private readonly string _tokenId;
        private readonly string _tokenSecret;
        private readonly string _corsOrigin;

        public MuxVideoProvider(
            HttpClient httpClient,
            IConfiguration configuration)
        {
            _httpClient = httpClient;

            _tokenId = configuration["Mux:TokenId"]
                ?? throw new InvalidOperationException(
                    "Mux TokenId is missing.");

            _tokenSecret = configuration["Mux:TokenSecret"]
                ?? throw new InvalidOperationException(
                    "Mux TokenSecret is missing.");

            _corsOrigin = configuration["Mux:CorsOrigin"]
                ?? throw new InvalidOperationException(
                    "Mux CorsOrigin is missing.");

            _httpClient.BaseAddress =
                new Uri("https://api.mux.com/video/v1/");
        }

        public async Task<VideoUploadResult> CreateUploadAsync(bool isPublic)
        {
            var requestBody = new
            {
                cors_origin = _corsOrigin,
                new_asset_settings = new
                {
                    playback_policies = new[]
                    {
                        isPublic ? "public" : "signed"
                    },
                    video_quality = "basic"
                }
            };

            using var request = CreateRequest(
                HttpMethod.Post,
                "uploads");

            request.Content = JsonContent.Create(requestBody);

            using var response = await _httpClient.SendAsync(request);

            response.EnsureSuccessStatusCode();

            var result = await response.Content.ReadFromJsonAsync<MuxUploadResponse>();

            if (result?.Data == null)
                throw new InvalidOperationException(
                    "Mux did not return upload information.");

            return new VideoUploadResult
            {
                UploadId = result.Data.Id,
                UploadUrl = result.Data.Url
            };
        }

        public async Task DeleteAssetAsync(string assetId)
        {
            using var request = CreateRequest(
                HttpMethod.Delete,
                $"assets/{Uri.EscapeDataString(assetId)}");

            using var response = await _httpClient.SendAsync(request);

            response.EnsureSuccessStatusCode();
        }

        public async Task CancelUploadAsync(string uploadId)
        {
            using var request = CreateRequest(
                HttpMethod.Delete,
                $"uploads/{Uri.EscapeDataString(uploadId)}");

            using var response = await _httpClient.SendAsync(request);

            response.EnsureSuccessStatusCode();
        }

        private HttpRequestMessage CreateRequest(HttpMethod method, string endpoint)
        {
            var request = new HttpRequestMessage(method, endpoint);

            var credentials = Convert.ToBase64String(
                Encoding.UTF8.GetBytes(
                    $"{_tokenId}:{_tokenSecret}"));

            request.Headers.Authorization =
                new AuthenticationHeaderValue(
                    "Basic",
                    credentials);

            return request;
        }

        private class MuxUploadResponse
        {
            public MuxUploadData? Data { get; set; }
        }

        private class MuxUploadData
        {
            public string Id { get; set; } = string.Empty;

            public string Url { get; set; } = string.Empty;
        }
    }
}