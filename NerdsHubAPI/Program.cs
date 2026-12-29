using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using NerdsHubAPI.Data;
using NerdsHubAPI.Services;
using NerdsHubAPI.Services.Cleanup;
using NerdsHubAPI.Services.Interfaces;
using System.Security.Claims;
using System.Text;
using NerdsHubAPI.Services.Profanity;
using NerdsHubAPI.Services.Profanity.Providers;


var builder = WebApplication.CreateBuilder(args);

// Controllers
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// PostgreSQL
var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection");

if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Database connection string is missing. Configure ConnectionStrings:DefaultConnection in User Secrets."
    );
}

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

// JWT Configuration
var jwtSettings = builder.Configuration.GetSection("Jwt");

var secretKey = jwtSettings["Key"];

if (string.IsNullOrWhiteSpace(secretKey))
{
    throw new InvalidOperationException(
        "JWT secret key is missing. Configure Jwt:Key in User Secrets."
    );
}

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme =
            JwtBearerDefaults.AuthenticationScheme;

        options.DefaultChallengeScheme =
            JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters =
            new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,

                ValidIssuer = jwtSettings["Issuer"],
                ValidAudience = jwtSettings["Audience"],

                IssuerSigningKey = new SymmetricSecurityKey(
                    Encoding.UTF8.GetBytes(secretKey)
                ),

                RoleClaimType = ClaimTypes.Role,

                ClockSkew = TimeSpan.Zero
            };

        // Read JWT from HTTP-only cookie and track user activity
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                context.Token = context.Request.Cookies["token"];
                return Task.CompletedTask;
            },

            OnTokenValidated = async context =>
            {
                var userIdClaim = context.Principal?
                    .FindFirst(ClaimTypes.NameIdentifier)?.Value;

                if (!int.TryParse(userIdClaim, out var userId))
                    return;

                var dbContext = context.HttpContext.RequestServices
                    .GetRequiredService<AppDbContext>();

                await dbContext.Users
                    .Where(u => u.Id == userId)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(u => u.LastActive, DateTime.UtcNow));
            }
        };
    });


// Authorization
builder.Services.AddAuthorization();


// Services

builder.Services.AddScoped<JwtService>();
builder.Services.AddScoped<IPolicyService, PolicyService>();
builder.Services.AddScoped<IRecommendationService, RecommendationService>();
builder.Services.AddScoped<IImageStorageService, ImageStorageService>();
builder.Services.AddScoped<IChannelDeletionService, ChannelDeletionService>();
builder.Services.AddScoped<IAccountDeletionService, AccountDeletionService>();

// Profanity filtering
builder.Services.AddSingleton<IProfanityWordProvider, TextFileProfanityWordProvider>();
builder.Services.AddSingleton<IProfanityFilterService, ProfanityFilterService>();

// Background cleanup services
builder.Services.AddHostedService<VideoViewProgressCleanupService>();
builder.Services.AddHostedService<AccountCleanupService>();

builder.Services.AddHttpClient<IVideoProvider, MuxVideoProvider>(); // storage (mux)



// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactApp", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

var app = builder.Build();

// Initialize profanity filter
using (var scope = app.Services.CreateScope())
{
    var profanityFilter = scope.ServiceProvider
        .GetRequiredService<IProfanityFilterService>();

    await profanityFilter.InitializeAsync();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}


app.UseWhen(
    context => !context.Request.Path.StartsWithSegments("/api/MuxWebhook"),
    branch =>
    {
        branch.UseHttpsRedirection();
    });

app.UseStaticFiles();

app.UseRouting();

app.UseCors("ReactApp");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();