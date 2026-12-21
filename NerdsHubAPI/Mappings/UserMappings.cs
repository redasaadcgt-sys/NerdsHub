using System.Linq.Expressions;
using NerdsHubAPI.Models;
using NerdsHubAPI.DTOs.User;

public static class UserMappings
{
    public static Expression<Func<User, UserResponseDto>> ToResponse()
    {
        return u => new UserResponseDto
        {
            Id = u.Id,
            Name = u.Name,
            Username = u.Username,
            Email = u.Email,
            Role = u.Role,
            CreatedAt = u.CreatedAt
        };
    }
}