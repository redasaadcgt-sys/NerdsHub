using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Data;
using NerdsHubAPI.DTOs.Mux;

using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Globalization;

namespace NerdsHubAPI.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    [AllowAnonymous]
    public class MuxWebhookController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<MuxWebhookController> _logger;
        private readonly IConfiguration _configuration;

        private bool VerifyMuxSignature(string body, string signatureHeader, string secret)
        {
            if (string.IsNullOrEmpty(signatureHeader))
                return false;

            var parts = signatureHeader.Split(',');

            var timestamp = parts
                .FirstOrDefault(p => p.StartsWith("t=", StringComparison.Ordinal))?
                .Substring(2);

            var signatures = parts
                .Where(p => p.StartsWith("v1=", StringComparison.Ordinal))
                .Select(p => p.Substring(3));

            if (string.IsNullOrEmpty(timestamp) ||
                !long.TryParse(timestamp, NumberStyles.None,
                    CultureInfo.InvariantCulture, out var timestampValue))
            {
                return false;
            }

            var currentTimestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();

            // Reject requests older than 5 minutes or too far in the future.
            if (timestampValue < currentTimestamp - 300 ||
                timestampValue > currentTimestamp + 300)
            {
                return false;
            }

            var signedPayload = $"{timestamp}.{body}";

            var key = Encoding.UTF8.GetBytes(secret);
            var payload = Encoding.UTF8.GetBytes(signedPayload);

            var expectedSignature = HMACSHA256.HashData(key, payload);

            foreach (var signature in signatures)
            {
                try
                {
                    var receivedSignature = Convert.FromHexString(signature);

                    if (receivedSignature.Length == expectedSignature.Length &&
                        CryptographicOperations.FixedTimeEquals(
                            expectedSignature,
                            receivedSignature))
                    {
                        return true;
                    }
                }
                catch (FormatException)
                {
                    continue;
                }
            }

            return false;
        }


        public MuxWebhookController(
            AppDbContext context,
            ILogger<MuxWebhookController> logger,
            IConfiguration configuration)
        {
            _context = context;
            _logger = logger;
            _configuration = configuration;

        }

        [HttpPost]
        public async Task<IActionResult> HandleWebhook()
        {
            var webhookSecret = _configuration["Mux:WebhookSecret"];

            if (string.IsNullOrEmpty(webhookSecret))
            {
                _logger.LogError("Mux webhook secret is missing.");
                return StatusCode(500);
            }

            using var reader = new StreamReader(Request.Body);
            var body = await reader.ReadToEndAsync();

            var signatureHeader = Request.Headers["mux-signature"].ToString();

            if (!VerifyMuxSignature(body, signatureHeader, webhookSecret))
            {
                _logger.LogWarning("Invalid Mux webhook signature.");
                return Unauthorized();
            }

            MuxWebhookDto? webhook;

            try
            {
                webhook = JsonSerializer.Deserialize<MuxWebhookDto>(
                    body,
                    new JsonSerializerOptions
                    {
                        PropertyNameCaseInsensitive = true
                    });
            }
            catch (JsonException)
            {
                return BadRequest("Invalid webhook payload.");
            }

            if (webhook?.Data == null)
                return BadRequest();

            switch (webhook.Type)
            {
                case "video.upload.asset_created":
                    await HandleAssetCreated(webhook.Data);
                    break;

                case "video.asset.ready":
                    await HandleAssetReady(webhook.Data);
                    break;

                case "video.asset.errored":
                    await HandleAssetErrored(webhook.Data);
                    break;

                default:
                    _logger.LogInformation(
                        "Ignoring Mux event: {EventType}",
                        webhook.Type);
                    break;
            }

            return Ok();
        }
        
        private async Task HandleAssetCreated(MuxWebhookData data)
        {
            if (string.IsNullOrEmpty(data.AssetId))
                return;

            var storage = await _context.VideoStorages
                .FirstOrDefaultAsync(s => s.UploadId == data.Id);

            if (storage == null)
            {
                _logger.LogWarning(
                    "No VideoStorage found for upload {UploadId}",
                    data.Id);
                return;
            }

            storage.AssetId = data.AssetId;
            storage.Status = "Processing";

            await _context.SaveChangesAsync();
        }

        private async Task HandleAssetReady(MuxWebhookData data)
        {
            var storage = await _context.VideoStorages
                .Include(s => s.Video)
                .FirstOrDefaultAsync(
                    s => s.AssetId == data.Id ||
                         (data.UploadId != null &&
                          s.UploadId == data.UploadId));

            if (storage == null)
            {
                _logger.LogWarning(
                    "No VideoStorage found. AssetId={AssetId}, UploadId={UploadId}",
                    data.Id,
                    data.UploadId);
                return;
            }

            storage.AssetId = data.Id;

            var expectedPolicy = storage.Video.IsPublic
                ? "public"
                : "signed";

            var playbackId = data.PlaybackIds?
                .FirstOrDefault(p => p.Policy == expectedPolicy)?.Id;

            if (string.IsNullOrEmpty(playbackId))
            {
                _logger.LogWarning(
                    "No {Policy} playback ID found for asset {AssetId}",
                    expectedPolicy,
                    data.Id);
                return;
            }

            storage.PlaybackId = playbackId;
            storage.Status = "Ready";

            storage.Video.Duration = data.Duration;

            await _context.SaveChangesAsync();

            _logger.LogInformation(
                "Video {VideoId} successfully processed. Duration: {Duration}",
                storage.VideoId,
                storage.Video.Duration);
        }

        private async Task HandleAssetErrored(MuxWebhookData data)
        {
            var storage = await _context.VideoStorages
                .FirstOrDefaultAsync(s => s.AssetId == data.Id);

            if (storage == null)
            {
                _logger.LogWarning(
                    "No VideoStorage found for failed asset {AssetId}",
                    data.Id);
                return;
            }

            storage.Status = "Failed";

            await _context.SaveChangesAsync();
        }
    }
}