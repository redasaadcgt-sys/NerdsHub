
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Data;
using NerdsHubAPI.Models;
using NerdsHubAPI.DTOs;

namespace NerdsHubAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CommentController : BaseController
    {
        private readonly AppDbContext _context;
        private readonly IPolicyService _policyService;

        public CommentController(
            AppDbContext context,
            IPolicyService policyService)
        {
            _context = context;
            _policyService = policyService;
        }

        // GET: api/Comment/video/5
        [HttpGet("video/{videoId:int}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetVideoComments(int videoId)
        {
            int? userId = User.Identity?.IsAuthenticated == true
                ? GetUserId()
                : null;

            if (!await _policyService.CanViewVideo(videoId, userId))
                return NotFound("Video not found.");

            var comments = await _context.Comments
                .Where(c => c.VideoId == videoId)
                .OrderByDescending(c =>
                    c.Reactions.Count(r => r.Type == ReactionType.Like) -
                    c.Reactions.Count(r => r.Type == ReactionType.Dislike))
                .ThenBy(c => c.CreatedAt)
                .Select(CommentMappings.ToResponse(userId))
                .ToListAsync();

            return Ok(comments);
        }

        // POST: api/Comment
        [HttpPost]
        public async Task<IActionResult> CreateComment([FromBody] CreateCommentDto dto)
        {

            string text = dto.Text.Trim();

            int userId = GetUserId();

            if (!await _policyService.CanComment(dto.VideoId, userId))
                return NotFound("Video not found or comments are disabled.");

            var comment = new Comment
            {
                Text = text,
                VideoId = dto.VideoId,
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Comments.Add(comment);
            await _context.SaveChangesAsync();

            var result = await _context.Comments
                .Where(c => c.Id == comment.Id)
                .Select(CommentMappings.ToResponse(userId))
                .FirstAsync();

            return CreatedAtAction(
                nameof(GetVideoComments),
                new { videoId = comment.VideoId },
                result);
        }

        // PUT: api/Comment/5
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateComment(int id, [FromBody] UpdateCommentDto dto)
        {
            string text = dto.Text.Trim();

            int userId = GetUserId();

            if (!await _policyService.CanEditComment(id, userId))
                return Forbid();

            var comment = await _context.Comments
                .FirstOrDefaultAsync(c => c.Id == id);

            if (comment == null)
                return NotFound("Comment not found.");

            comment.Text = text;

            await _context.SaveChangesAsync();

            var result = await _context.Comments
                .Where(c => c.Id == id)
                .Select(CommentMappings.ToResponse(userId))
                .FirstAsync();

            return Ok(result);
        }

        // DELETE: api/Comment/5
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteComment(int id)
        {
            int userId = GetUserId();

            if (!await _policyService.CanDeleteComment(id, userId))
                return Forbid();

            var comment = await _context.Comments
                .FirstOrDefaultAsync(c => c.Id == id);

            if (comment == null)
                return NotFound("Comment not found.");

            _context.Comments.Remove(comment);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
