using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Models;

namespace NerdsHubAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(
            DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }
        public DbSet<User> Users { get; set; }
        public DbSet<Channel> Channels { get; set; }
        public DbSet<Subscription> Subscriptions { get; set; }
        public DbSet<Video> Videos { get; set; }
        public DbSet<VideoStorage> VideoStorages { get; set; }
        public DbSet<VideoViewProgress> VideoViewProgresses { get; set; }
        public DbSet<VideoWatch> VideoWatches { get; set; }
        public DbSet<VideoReaction> VideoReactions { get; set; }
        public DbSet<Comment> Comments { get; set; }
        public DbSet<CommentReaction> CommentReactions { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // user
            modelBuilder.Entity<User>(entity =>
            {
                // Unique username
                entity.HasIndex(u => u.Username)
                    .IsUnique();

                // Unique email
                entity.HasIndex(u => u.Email)
                    .IsUnique();

                // Channel relationship (one-to-one)
                entity.HasOne(u => u.Channel)
                    .WithOne(c => c.User)
                    .HasForeignKey<Channel>(c => c.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Comments relationship (one-to-many)
                entity.HasMany(u => u.Comments)
                    .WithOne(c => c.User)
                    .HasForeignKey(c => c.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // channel
            modelBuilder.Entity<Channel>(entity =>
            {
                // Unique channel name
                entity.HasIndex(c => c.ChannelName)
                    .IsUnique();
            });

            // subscription
            modelBuilder.Entity<Subscription>(entity =>
            {
                // Composite primary key
                entity.HasKey(s => new { s.UserId, s.ChannelId });

                // User relationship (one-to-many)
                entity.HasOne(s => s.User)
                    .WithMany(u => u.Subscriptions)
                    .HasForeignKey(s => s.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Channel relationship (one-to-many)
                entity.HasOne(s => s.Channel)
                    .WithMany(c => c.Subscribers)
                    .HasForeignKey(s => s.ChannelId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Index for faster queries
                entity.HasIndex(s => s.ChannelId);
            });

            // video
            modelBuilder.Entity<Video>(entity =>
            {
                // Channel relationship (one-to-many)
                entity.HasOne(v => v.Channel)
                    .WithMany(c => c.Videos)
                    .HasForeignKey(v => v.ChannelId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Storage relationship (one-to-one)
                entity.HasOne(v => v.Storage)
                    .WithOne(s => s.Video)
                    .HasForeignKey<VideoStorage>(s => s.VideoId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Comments relationship (one-to-many)
                entity.HasMany(v => v.Comments)
                    .WithOne(c => c.Video)
                    .HasForeignKey(c => c.VideoId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // video view progress
            modelBuilder.Entity<VideoViewProgress>(entity =>
            {
                // Primary key
                entity.HasKey(p => p.Id);

                // User relationship (optional for anonymous users)
                entity.HasOne(p => p.User)
                    .WithMany(u => u.VideoViewProgresses)
                    .HasForeignKey(p => p.UserId)
                    .IsRequired(false)
                    .OnDelete(DeleteBehavior.Cascade);

                // Video relationship
                entity.HasOne(p => p.Video)
                    .WithMany(v => v.ViewProgresses)
                    .HasForeignKey(p => p.VideoId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Unique session identifier
                entity.HasIndex(p => p.SessionId)
                    .IsUnique();

                // Indexes for faster queries
                entity.HasIndex(p => p.UserId);
                entity.HasIndex(p => p.VideoId);
            });

            // video views
            modelBuilder.Entity<VideoWatch>(entity =>
            {
                // Composite primary key
                entity.HasKey(w => new { w.UserId, w.VideoId });

                // User relationship
                entity.HasOne(w => w.User)
                    .WithMany(u => u.VideoWatches)
                    .HasForeignKey(w => w.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Video relationship
                entity.HasOne(w => w.Video)
                    .WithMany(v => v.Watches)
                    .HasForeignKey(w => w.VideoId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Index for sorting watch history
                entity.HasIndex(w => w.LastWatchedAt);
            });

            // video reaction
            modelBuilder.Entity<VideoReaction>(entity =>
            {
                // Composite primary key
                entity.HasKey(r => new { r.UserId, r.VideoId });

                // User relationship
                entity.HasOne(r => r.User)
                    .WithMany(u => u.VideoReactions)
                    .HasForeignKey(r => r.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Video relationship
                entity.HasOne(r => r.Video)
                    .WithMany(v => v.Reactions)
                    .HasForeignKey(r => r.VideoId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Index for faster queries
                entity.HasIndex(r => r.VideoId);
            });

            // comment reaction
            modelBuilder.Entity<CommentReaction>(entity =>
            {
                // Composite primary key
                entity.HasKey(r => new { r.UserId, r.CommentId });

                // User relationship
                entity.HasOne(r => r.User)
                    .WithMany(u => u.CommentReactions)
                    .HasForeignKey(r => r.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Comment relationship
                entity.HasOne(r => r.Comment)
                    .WithMany(c => c.Reactions)
                    .HasForeignKey(r => r.CommentId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Index for faster queries
                entity.HasIndex(r => r.CommentId);
            });
        }
    }
}