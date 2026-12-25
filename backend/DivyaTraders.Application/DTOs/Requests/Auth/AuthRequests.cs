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

public record AdminUpdateProfileRequest(
    [Required, MaxLength(120)] string FullName,
    [Required, EmailAddress, MaxLength(160)] string Email
);

public record AdminChangePasswordRequest(
    [Required, MinLength(8), MaxLength(128)] string NewPassword,
    [Required, MinLength(8), MaxLength(128)] string ConfirmPassword
);

public record AdminForgotPasswordRequest(
    [Required, EmailAddress, MaxLength(160)] string Email
);

public record AdminResetPasswordRequest(
    [Required, EmailAddress, MaxLength(160)] string Email,
    [Required, StringLength(6, MinimumLength = 6)] string Otp,
    [Required, MinLength(8), MaxLength(128)] string NewPassword,
    [Required, MinLength(8), MaxLength(128)] string ConfirmPassword
);

public record AdminVerifyResetEmailRequest(
    [Required, EmailAddress, MaxLength(160)] string Email
);

public record AdminDirectResetPasswordRequest(
    [Required, EmailAddress, MaxLength(160)] string Email,
    [Required] string ResetToken,
    [Required, MinLength(8), MaxLength(128)] string NewPassword,
    [Required, MinLength(8), MaxLength(128)] string ConfirmPassword
);
