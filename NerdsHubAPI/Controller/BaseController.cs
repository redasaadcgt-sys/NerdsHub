
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace NerdsHubAPI.Controllers
{
    public abstract class BaseController : ControllerBase
    {
        protected int GetUserId()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)
                         ?? User.FindFirstValue("sub");

            if (!int.TryParse(userId, out int id))
                throw new UnauthorizedAccessException();

            return id;
        }
    }
}