
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using NerdsHubAPI.Data;
using NerdsHubAPI.Interfaces;
using NerdsHubAPI.Services;
using NerdsHubAPI.Services.Interfaces;
using NerdsHubAPI.Services.VideoProviders;
using System.Security.Claims;
using System.Text;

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

        // Read JWT from HTTP-only cookie
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                context.Token = context.Request.Cookies["token"];
                return Task.CompletedTask;
            }
        };
    });


// Authorization
builder.Services.AddAuthorization();

// Visiblility
builder.Services.AddScoped<IPolicyService, PolicyService>();

// Register services
builder.Services.AddScoped<JwtService>();

builder.Services.AddScoped<
    IRecommendationService,
    RecommendationService
>();

builder.Services.AddScoped<
    IImageStorageService,
    ImageStorageService
>();

builder.Services.AddScoped<
    IChannelCleanupService,
    ChannelCleanupService
>();

builder.Services.AddHostedService<VideoViewProgressCleanupService>();

// storage (mux)
builder.Services.AddHttpClient<
    IVideoProvider,
    MuxVideoProvider
>();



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