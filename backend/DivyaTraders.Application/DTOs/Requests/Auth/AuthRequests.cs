using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Application.DTOs.Requests.Auth;

public record AdminLoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record AdminDirectLoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record AdminVerifyOtpRequest(
    [Required] string ChallengeToken,
    [Required, StringLength(6, MinimumLength = 6)] string Otp
);

public record AdminResendOtpRequest(
    [Required] string ChallengeToken
);
