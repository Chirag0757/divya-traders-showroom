namespace DivyaTraders.Application.Common;

public class ValidationResponse
{
    public bool Success { get; set; } = false;
    public string Message { get; set; } = "One or more validation errors occurred.";
    public Dictionary<string, string[]> Errors { get; set; } = new();
}
