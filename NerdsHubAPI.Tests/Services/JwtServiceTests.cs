
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using NerdsHubAPI.Services;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Xunit;

namespace NerdsHubApi.Tests.Services
{
    public class JwtServiceTests
    {
        private readonly JwtService _jwtService;
        private readonly string _key = "ThisIsASecretKeyForJwtTesting123456789";
        private readonly string _issuer = "NerdsHub";
        private readonly string _audience = "NerdsHubUsers";

        public JwtServiceTests()
        {
            var settings = new Dictionary<string, string?>
            {
                { "Jwt:Key", _key },
                { "Jwt:Issuer", _issuer },
                { "Jwt:Audience", _audience }
            };

            IConfiguration configuration = new ConfigurationBuilder()
                .AddInMemoryCollection(settings)
                .Build();

            _jwtService = new JwtService(configuration);
        }

        [Fact]
        public void GenerateToken_ShouldReturnValidJwtToken()
        {
            var expiration = DateTime.UtcNow.AddHours(1);

            var token = _jwtService.GenerateToken(
                "user123",
                "User",
                expiration
            );

            Assert.False(string.IsNullOrWhiteSpace(token));

            var handler = new JwtSecurityTokenHandler();

            Assert.True(handler.CanReadToken(token));
        }

        [Fact]
        public void GenerateToken_ShouldContainCorrectUserId()
        {
            var expiration = DateTime.UtcNow.AddHours(1);

            var token = _jwtService.GenerateToken(
                "user123",
                "User",
                expiration
            );

            var jwtToken = new JwtSecurityTokenHandler()
                .ReadJwtToken(token);

            var userId = jwtToken.Claims
                .First(c => c.Type == ClaimTypes.NameIdentifier)
                .Value;

            Assert.Equal("user123", userId);
        }

        [Fact]
        public void GenerateToken_ShouldContainCorrectRole()
        {
            var expiration = DateTime.UtcNow.AddHours(1);

            var token = _jwtService.GenerateToken(
                "user123",
                "Admin",
                expiration
            );

            var jwtToken = new JwtSecurityTokenHandler()
                .ReadJwtToken(token);

            var role = jwtToken.Claims
                .First(c => c.Type == ClaimTypes.Role)
                .Value;

            Assert.Equal("Admin", role);
        }

        [Fact]
        public void GenerateToken_ShouldContainCorrectIssuerAndAudience()
        {
            var expiration = DateTime.UtcNow.AddHours(1);

            var token = _jwtService.GenerateToken(
                "user123",
                "User",
                expiration
            );

            var jwtToken = new JwtSecurityTokenHandler()
                .ReadJwtToken(token);

            Assert.Equal(_issuer, jwtToken.Issuer);
            Assert.Equal(_audience, jwtToken.Audiences.First());
        }

        [Fact]
        public void GenerateToken_ShouldContainCorrectExpiration()
        {
            var expiration = DateTime.UtcNow.AddHours(1);

            var token = _jwtService.GenerateToken(
                "user123",
                "User",
                expiration
            );

            var jwtToken = new JwtSecurityTokenHandler()
                .ReadJwtToken(token);

            Assert.Equal(
                 new DateTimeOffset(expiration.ToUniversalTime()).ToUnixTimeSeconds(),
                new DateTimeOffset(DateTime.SpecifyKind(jwtToken.ValidTo, DateTimeKind.Utc)).ToUnixTimeSeconds()
            );
        }

        [Fact]
        public void GenerateToken_ShouldUseHmacSha256SigningAlgorithm()
        {
            var expiration = DateTime.UtcNow.AddHours(1);

            var token = _jwtService.GenerateToken(
                "user123",
                "User",
                expiration
            );

            var jwtToken = new JwtSecurityTokenHandler()
                .ReadJwtToken(token);

            Assert.Equal(
                SecurityAlgorithms.HmacSha256,
                jwtToken.Header.Alg
            );
        }
    }
}
