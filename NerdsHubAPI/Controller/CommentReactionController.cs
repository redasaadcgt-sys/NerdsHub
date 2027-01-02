
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using NerdsHubAPI.Data;
using NerdsHubAPI.DTOs;
using NerdsHubAPI.Models;
using NerdsHubAPI.Services.Interfaces;

namespace NerdsHubAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CommentReactionController : BaseController
    {
        private readonly AppDbContext _context;
        private readonly IPolicyService _policyService;

        public CommentReactionController(
            AppDbContext context,
            IPolicyService policyService)
        {
            _context = context;
            _policyService = policyService;
        }

        // PUT: api/CommentReaction/{commentId}
        [EnableRateLimiting("General")]
        [HttpPut("{commentId:int}")]
        public async Task<IActionResult> setCommentReaction(int commentId, [FromBody] SetCommentReactionDto dto)
        {
            var userId = GetUserId();

            if (!Enum.IsDefined(typeof(ReactionType), dto.Type))
                return BadRequest("Invalid reaction type.");

            if (!await _policyService.CanReactToComment(commentId, userId))
                return NotFound("Comment not found or unavailable.");

            var reaction = await _context.CommentReactions
                .FirstOrDefaultAsync(r =>
                    r.UserId == userId &&
                    r.CommentId == commentId);

            if (reaction == null)
            {
                reaction = new CommentReaction
                {
                    UserId = userId,
                    CommentId = commentId,
                    Type = dto.Type
                };

                _context.CommentReactions.Add(reaction);
            }
            else
            {
                reaction.Type = dto.Type;
            }

            await _context.SaveChangesAsync();

            var updatedComment = await _context.Comments
                .Where(c => c.Id == commentId)
                .Select(CommentMappings.ToResponse(userId))
                .FirstAsync();

            return Ok(updatedComment);
        }

        // DELETE: api/CommentReaction/{commentId}
        [EnableRateLimiting("General")]
        [HttpDelete("{commentId:int}")]
        public async Task<IActionResult> removeCommentReaction(int commentId)
        {
            var userId = GetUserId();

            if (!await _policyService.CanReactToComment(commentId, userId))
                return NotFound("Comment not found or unavailable.");

            var reaction = await _context.CommentReactions
                .FirstOrDefaultAsync(r =>
                    r.UserId == userId &&
                    r.CommentId == commentId);

            if (reaction != null)
            {
                _context.CommentReactions.Remove(reaction);
                await _context.SaveChangesAsync();
            }

            var updatedComment = await _context.Comments
                .Where(c => c.Id == commentId)
                .Select(CommentMappings.ToResponse(userId))
                .FirstAsync();

            return Ok(updatedComment);
        }
    }
}
