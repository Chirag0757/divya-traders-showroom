namespace DivyaTraders.Application.DTOs.Responses.Auth;

public record AuthStepResult(bool Success, int StatusCode, string Message, object? Payload = null);

public record AdminLoginChallengeResponse(
    bool RequiresOtp,
    string ChallengeToken,
    int ExpiresInSeconds,
    string MaskedEmail,
    string Message
);

public record AdminAuthSuccessResponse(
    string Token,
    DateTime ExpiresAtUtc,
    string Email,
    string FullName,
    string Role
);
