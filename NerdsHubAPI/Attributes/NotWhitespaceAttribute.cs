using System.ComponentModel.DataAnnotations;

namespace NerdsHubAPI.Attributes
{
    public class NotWhitespaceAttribute : ValidationAttribute
    {
        public override bool IsValid(object? value)
        {
            return value is null ||
                   (value is string text && !string.IsNullOrWhiteSpace(text));
        }
    }
}