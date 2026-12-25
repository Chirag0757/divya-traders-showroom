using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Infrastructure.Persistence.Context;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Auth;
using DivyaTraders.Application.DTOs.Responses.Auth;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;

namespace DivyaTraders.Infrastructure.Services;

public class AuthService : IAuthService
{
    private const int MaxFailedAttempts = 5;
    private static readonly TimeSpan LockoutDuration = TimeSpan.FromMinutes(15);
    private static readonly TimeSpan OtpExpiry = TimeSpan.FromMinutes(5);
    private static readonly TimeSpan OtpCooldown = TimeSpan.FromSeconds(30);
    private const int MaxOtpIssuesPerWindow = 5;
    private static readonly TimeSpan OtpRateWindow = TimeSpan.FromMinutes(15);

    private readonly ApplicationDbContext _db;
    private readonly IEmailQueueService _emailQueue;
    private readonly IConfiguration _config;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        ApplicationDbContext db,
        IEmailQueueService emailQueue,
        IConfiguration config,
        ILogger<AuthService> logger)
    {
        _db = db;
        _emailQueue = emailQueue;
        _config = config;
        _logger = logger;
    }

    public async Task<AuthStepResult> InitiatePasswordLoginAsync(AdminLoginRequest request, string ipAddress, CancellationToken ct = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await _db.AdminUsers.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail, ct);

        if (user == null || !user.IsActive)
        {
            await RecordAuditAsync(normalizedEmail, "PasswordFailed", ipAddress, "Unknown or inactive admin email.");
            return new AuthStepResult(false, 401, "Invalid email or password.");
        }

        if (user.LockoutUntilUtc.HasValue && user.LockoutUntilUtc.Value > DateTime.UtcNow)
        {
            var remaining = Math.Ceiling((user.LockoutUntilUtc.Value - DateTime.UtcNow).TotalMinutes);
            await RecordAuditAsync(normalizedEmail, "AccountLocked", ipAddress, "Login attempt during active lockout.");
            return new AuthStepResult(false, 423,
                $"Account is temporarily locked due to repeated failed attempts. Try again in {remaining} minute(s).");
        }

        if (!SecurityHashing.VerifyPassword(request.Password, user.PasswordHash, user.PasswordSalt))
        {
            user.FailedLoginAttempts++;
            if (user.FailedLoginAttempts >= MaxFailedAttempts)
            {
                user.LockoutUntilUtc = DateTime.UtcNow.Add(LockoutDuration);
                await RecordAuditAsync(normalizedEmail, "AccountLocked", ipAddress, $"Locked after {user.FailedLoginAttempts} failed password attempts.");
            }
            else
            {
                await RecordAuditAsync(normalizedEmail, "PasswordFailed", ipAddress, $"Attempt {user.FailedLoginAttempts} of {MaxFailedAttempts}.");
            }
            await _db.SaveChangesAsync();
            return new AuthStepResult(false, 401, "Invalid email or password.");
        }

        user.FailedLoginAttempts = 0;
        user.LockoutUntilUtc = null;

        var rateLimitCheck = await CheckOtpRateLimitAsync(user.Id, normalizedEmail, ipAddress);
        if (rateLimitCheck != null)
        {
            await _db.SaveChangesAsync();
            return rateLimitCheck;
        }

        var challenge = await IssueOtpChallengeAsync(user, ipAddress);
        await RecordAuditAsync(normalizedEmail, "PasswordSuccess", ipAddress, "Password verified; 2FA OTP challenge issued.");
        await _db.SaveChangesAsync();

        var response = new AdminLoginChallengeResponse(
            RequiresOtp: true,
            ChallengeToken: challenge.ChallengeToken,
            ExpiresInSeconds: (int)OtpExpiry.TotalSeconds,
            MaskedEmail: MaskEmail(user.Email),
            Message: "Password verified. Enter the 6-digit verification code sent to your admin email."
        );

        return new AuthStepResult(true, 200, response.Message, response);
    }

    public async Task<AuthStepResult> DirectPasswordLoginAsync(AdminDirectLoginRequest request, string ipAddress, CancellationToken ct = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await _db.AdminUsers.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail, ct);

        if (user == null || !user.IsActive)
        {
            await RecordAuditAsync(normalizedEmail, "DirectLoginFailed", ipAddress, "Unknown or inactive admin ID.");
            await _db.SaveChangesAsync();
            return new AuthStepResult(false, 401, "Invalid admin ID or password.");
        }

        if (user.LockoutUntilUtc.HasValue && user.LockoutUntilUtc.Value > DateTime.UtcNow)
        {
            var remaining = Math.Ceiling((user.LockoutUntilUtc.Value - DateTime.UtcNow).TotalMinutes);
            await RecordAuditAsync(normalizedEmail, "AccountLocked", ipAddress, "Direct login attempt during active lockout.");
            await _db.SaveChangesAsync();
            return new AuthStepResult(false, 423,
                $"Account is temporarily locked due to repeated failed attempts. Try again in {remaining} minute(s).");
        }

        if (!SecurityHashing.VerifyPassword(request.Password, user.PasswordHash, user.PasswordSalt))
        {
            user.FailedLoginAttempts++;
            if (user.FailedLoginAttempts >= MaxFailedAttempts)
            {
                user.LockoutUntilUtc = DateTime.UtcNow.Add(LockoutDuration);
                await RecordAuditAsync(normalizedEmail, "AccountLocked", ipAddress, $"Locked after {user.FailedLoginAttempts} failed direct login attempts.");
            }
            else
            {
                await RecordAuditAsync(normalizedEmail, "DirectLoginFailed", ipAddress, $"Attempt {user.FailedLoginAttempts} of {MaxFailedAttempts}.");
            }
            await _db.SaveChangesAsync();
            return new AuthStepResult(false, 401, "Invalid admin ID or password.");
        }

        user.FailedLoginAttempts = 0;
        user.LockoutUntilUtc = null;
        user.LastLoginUtc = DateTime.UtcNow;

        await RecordAuditAsync(user.Email, "DirectLoginVerified", ipAddress, "Admin ID & password verified; JWT issued.");
        await _db.SaveChangesAsync();

        var (token, expiresAtUtc) = GenerateJwtToken(user);
        return new AuthStepResult(true, 200, "Authentication successful.",
            new AdminAuthSuccessResponse(token, expiresAtUtc, user.Email, user.FullName, user.Role));
    }

    public async Task<AuthStepResult> VerifyOtpAsync(AdminVerifyOtpRequest request, string ipAddress, CancellationToken ct = default)
    {
        var challenge = await _db.AdminOtpChallenges
            .Include(c => c.AdminUser)
            .FirstOrDefaultAsync(c => c.ChallengeToken == request.ChallengeToken, ct);

        if (challenge == null || challenge.AdminUser == null)
            return new AuthStepResult(false, 401, "Invalid or unknown OTP challenge.");

        var user = challenge.AdminUser;
        if (!user.IsActive)
            return new AuthStepResult(false, 403, "Admin account is disabled.");

        if (user.LockoutUntilUtc.HasValue && user.LockoutUntilUtc.Value > DateTime.UtcNow)
            return new AuthStepResult(false, 423, "Account is locked due to excessive failed verification attempts.");

        if (challenge.IsUsed)
        {
            await RecordAuditAsync(user.Email, "OtpFailed", ipAddress, "Attempted reuse of consumed OTP challenge.");
            await _db.SaveChangesAsync();
            return new AuthStepResult(false, 400, "This OTP has already been used. Please sign in again.");
        }

        if (challenge.ExpiresAtUtc <= DateTime.UtcNow)
        {
            await RecordAuditAsync(user.Email, "OtpFailed", ipAddress, "Attempted verification with expired OTP.");
            await _db.SaveChangesAsync();
            return new AuthStepResult(false, 400, "OTP has expired. Request a new code or sign in again.");
        }

        if (challenge.AttemptCount >= challenge.MaxAttempts)
            return new AuthStepResult(false, 429, "Maximum OTP verification attempts exceeded.");

        if (!SecurityHashing.VerifyOtp(request.Otp.Trim(), challenge.OtpHash, challenge.OtpSalt))
        {
            challenge.AttemptCount++;
            if (challenge.AttemptCount >= challenge.MaxAttempts)
            {
                challenge.IsUsed = true;
                user.LockoutUntilUtc = DateTime.UtcNow.Add(LockoutDuration);
                await RecordAuditAsync(user.Email, "AccountLocked", ipAddress, "Locked after max failed OTP attempts.");
                await _db.SaveChangesAsync();
                return new AuthStepResult(false, 423,
                    "Too many invalid OTP attempts. Account locked for 15 minutes.");
            }

            await RecordAuditAsync(user.Email, "OtpFailed", ipAddress, $"Invalid OTP attempt {challenge.AttemptCount}/{challenge.MaxAttempts}.");
            await _db.SaveChangesAsync();
            var remainingAttempts = challenge.MaxAttempts - challenge.AttemptCount;
            return new AuthStepResult(false, 401,
                $"Invalid OTP code. {remainingAttempts} attempt(s) remaining.");
        }

        challenge.IsUsed = true;
        challenge.UsedAtUtc = DateTime.UtcNow;
        user.LastLoginUtc = DateTime.UtcNow;
        user.FailedLoginAttempts = 0;
        user.LockoutUntilUtc = null;

        await RecordAuditAsync(user.Email, "OtpVerified", ipAddress, "2FA OTP verified; admin JWT issued.");
        await _db.SaveChangesAsync();

        var (token, expiresAtUtc) = GenerateJwtToken(user);
        return new AuthStepResult(true, 200, "Authentication successful.",
            new AdminAuthSuccessResponse(token, expiresAtUtc, user.Email, user.FullName, user.Role));
    }

    public async Task<AuthStepResult> ResendOtpAsync(AdminResendOtpRequest request, string ipAddress, CancellationToken ct = default)
    {
        var existing = await _db.AdminOtpChallenges
            .Include(c => c.AdminUser)
            .FirstOrDefaultAsync(c => c.ChallengeToken == request.ChallengeToken, ct);

        if (existing?.AdminUser == null || !existing.AdminUser.IsActive)
            return new AuthStepResult(false, 400, "Invalid session token. Please log in again.");

        var user = existing.AdminUser;
        if (user.LockoutUntilUtc.HasValue && user.LockoutUntilUtc.Value > DateTime.UtcNow)
            return new AuthStepResult(false, 423, "Account is currently locked.");

        var rateLimit = await CheckOtpRateLimitAsync(user.Id, user.Email, ipAddress);
        if (rateLimit != null)
        {
            await _db.SaveChangesAsync();
            return rateLimit;
        }

        existing.IsUsed = true;
        var nextChallenge = await IssueOtpChallengeAsync(user, ipAddress);
        await _db.SaveChangesAsync();

        var response = new AdminLoginChallengeResponse(
            RequiresOtp: true,
            ChallengeToken: nextChallenge.ChallengeToken,
            ExpiresInSeconds: (int)OtpExpiry.TotalSeconds,
            MaskedEmail: MaskEmail(user.Email),
            Message: "A fresh 6-digit OTP has been sent to your admin email."
        );
        return new AuthStepResult(true, 200, response.Message, response);
    }

    public async Task<AuthStepResult> UpdateProfileAsync(int adminUserId, AdminUpdateProfileRequest request, string ipAddress, CancellationToken ct = default)
    {
        var user = await _db.AdminUsers.FirstOrDefaultAsync(u => u.Id == adminUserId, ct);
        if (user == null || !user.IsActive)
            return new AuthStepResult(false, 404, "Admin account not found.");

        var fullName = request.FullName.Trim();
        var email = request.Email.Trim();
        var normalizedEmail = email.ToLowerInvariant();

        if (string.IsNullOrWhiteSpace(fullName))
            return new AuthStepResult(false, 400, "Full name is required.");

        var emailTaken = await _db.AdminUsers.AnyAsync(
            u => u.Id != adminUserId && u.Email.ToLower() == normalizedEmail, ct);
        if (emailTaken)
            return new AuthStepResult(false, 409, "That email address is already registered to another admin account.");

        var oldEmail = user.Email;
        user.FullName = fullName;
        user.Email = email;

        await RecordAuditAsync(user.Email, "ProfileUpdated", ipAddress,
            oldEmail.Equals(email, StringComparison.OrdinalIgnoreCase)
                ? "Admin full name updated."
                : $"Admin profile updated (email changed from {oldEmail} to {email}).");
        await _db.SaveChangesAsync(ct);

        var (token, expiresAtUtc) = GenerateJwtToken(user);
        return new AuthStepResult(true, 200, "Admin profile updated successfully.",
            new AdminAuthSuccessResponse(token, expiresAtUtc, user.Email, user.FullName, user.Role));
    }

    public async Task<AuthStepResult> ChangePasswordAsync(int adminUserId, AdminChangePasswordRequest request, string ipAddress, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 8)
            return new AuthStepResult(false, 400, "New password must be at least 8 characters long.");

        if (!string.Equals(request.NewPassword, request.ConfirmPassword, StringComparison.Ordinal))
            return new AuthStepResult(false, 400, "New password and confirmation do not match.");

        var user = await _db.AdminUsers.FirstOrDefaultAsync(u => u.Id == adminUserId, ct);
        if (user == null || !user.IsActive)
            return new AuthStepResult(false, 404, "Admin account not found.");

        var (hash, salt) = SecurityHashing.HashPassword(request.NewPassword);
        user.PasswordHash = hash;
        user.PasswordSalt = salt;
        user.FailedLoginAttempts = 0;
        user.LockoutUntilUtc = null;

        await RecordAuditAsync(user.Email, "PasswordChanged", ipAddress, "Admin password updated from profile panel.");
        await _db.SaveChangesAsync(ct);

        return new AuthStepResult(true, 200, "Password updated successfully.",
            new { message = "Password updated successfully." });
    }

    public async Task<AuthStepResult> ForgotPasswordAsync(AdminForgotPasswordRequest request, string ipAddress, CancellationToken ct = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await _db.AdminUsers.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail && u.IsActive, ct);

        const string genericMsg = "If an active admin account matches that email, a 6-digit password reset code has been sent.";
        if (user == null)
        {
            await RecordAuditAsync(normalizedEmail, "PasswordResetRequested", ipAddress, "No active admin account matched email.");
            await _db.SaveChangesAsync(ct);
            return new AuthStepResult(true, 200, genericMsg, new { message = genericMsg });
        }

        var rateLimit = await CheckOtpRateLimitAsync(user.Id, user.Email, ipAddress);
        if (rateLimit != null)
        {
            await _db.SaveChangesAsync();
            return rateLimit;
        }

        var otp = SecurityHashing.GenerateNumericOtp(6);
        var (otpHash, otpSalt) = SecurityHashing.HashOtp(otp);
        var resetToken = $"pwdreset:{Convert.ToHexString(RandomNumberGenerator.GetBytes(20)).ToLowerInvariant()}";
        var expiresAt = DateTime.UtcNow.AddMinutes(10);

        _db.AdminOtpChallenges.Add(new AdminOtpChallenge
        {
            AdminUserId = user.Id,
            ChallengeToken = resetToken,
            OtpHash = otpHash,
            OtpSalt = otpSalt,
            ExpiresAtUtc = expiresAt,
            IsUsed = false,
            AttemptCount = 0,
            MaxAttempts = 5,
            CreatedAtUtc = DateTime.UtcNow,
            RequestIp = ipAddress
        });

        await RecordAuditAsync(user.Email, "PasswordResetIssued", ipAddress, $"Password reset code issued (expires {expiresAt:O}).");

        var body = $"""
            Divya Traders Showroom Admin Password Reset
            -------------------------------------------
            Your 6-digit password reset code is: {otp}

            This code expires in 10 minutes and can only be used once.
            Request IP: {ipAddress}
            If you did not request a password reset, please ignore this message.
            """;

        await _emailQueue.EnqueueAsync(user.Email, "Divya Traders Admin — Password Reset Code", body, "AdminPasswordReset", ct);
        _logger.LogInformation("[ADMIN PASSWORD RESET] Issued code for {Email} (Expires {Expires:HH:mm:ss} UTC)", user.Email, expiresAt);
        await _db.SaveChangesAsync(ct);

        return new AuthStepResult(true, 200, genericMsg, new { message = genericMsg, expiresInSeconds = 600 });
    }

    public async Task<AuthStepResult> ResetPasswordAsync(AdminResetPasswordRequest request, string ipAddress, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 8)
            return new AuthStepResult(false, 400, "New password must be at least 8 characters long.");

        if (!string.Equals(request.NewPassword, request.ConfirmPassword, StringComparison.Ordinal))
            return new AuthStepResult(false, 400, "New password and confirmation do not match.");

        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await _db.AdminUsers.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail && u.IsActive, ct);
        if (user == null)
            return new AuthStepResult(false, 400, "Invalid email or reset code.");

        var challenge = await _db.AdminOtpChallenges
            .Where(c => c.AdminUserId == user.Id && c.ChallengeToken.StartsWith("pwdreset:") && !c.IsUsed)
            .OrderByDescending(c => c.CreatedAtUtc)
            .FirstOrDefaultAsync(ct);

        if (challenge == null || challenge.ExpiresAtUtc <= DateTime.UtcNow)
            return new AuthStepResult(false, 400, "Reset code is missing or expired. Please request a new code.");

        if (challenge.AttemptCount >= challenge.MaxAttempts)
            return new AuthStepResult(false, 429, "Maximum reset attempts exceeded. Request a new code.");

        if (!SecurityHashing.VerifyOtp(request.Otp.Trim(), challenge.OtpHash, challenge.OtpSalt))
        {
            challenge.AttemptCount++;
            if (challenge.AttemptCount >= challenge.MaxAttempts) challenge.IsUsed = true;
            await RecordAuditAsync(user.Email, "PasswordResetFailed", ipAddress, $"Invalid reset code attempt {challenge.AttemptCount}/{challenge.MaxAttempts}.");
            await _db.SaveChangesAsync(ct);
            return new AuthStepResult(false, 401, "Invalid reset code.");
        }

        challenge.IsUsed = true;
        challenge.UsedAtUtc = DateTime.UtcNow;

        var (hash, salt) = SecurityHashing.HashPassword(request.NewPassword);
        user.PasswordHash = hash;
        user.PasswordSalt = salt;
        user.FailedLoginAttempts = 0;
        user.LockoutUntilUtc = null;

        await RecordAuditAsync(user.Email, "PasswordResetCompleted", ipAddress, "Admin password reset via email verification code.");
        await _db.SaveChangesAsync(ct);

        return new AuthStepResult(true, 200, "Password reset successfully. You can now sign in with your new password.",
            new { message = "Password reset successfully. You can now sign in with your new password." });
    }

    public async Task<AuthStepResult> VerifyResetEmailLocalAsync(AdminVerifyResetEmailRequest request, string ipAddress, CancellationToken ct = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await _db.AdminUsers.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail && u.IsActive, ct);

        if (user == null)
        {
            await RecordAuditAsync(normalizedEmail, "LocalPasswordResetInvalidEmail", ipAddress, "Local reset email check did not match an active admin account.");
            await _db.SaveChangesAsync(ct);
            return new AuthStepResult(false, 400, "Invalid email address. No active admin account matches that email.");
        }

        var priorTokens = await _db.AdminOtpChallenges
            .Where(c => c.AdminUserId == user.Id && c.ChallengeToken.StartsWith("localreset:") && !c.IsUsed)
            .ToListAsync(ct);
        foreach (var prior in priorTokens)
        {
            prior.IsUsed = true;
            prior.UsedAtUtc = DateTime.UtcNow;
        }

        var tokenId = Convert.ToHexString(RandomNumberGenerator.GetBytes(12)).ToLowerInvariant();
        var secret = Convert.ToHexString(RandomNumberGenerator.GetBytes(24)).ToLowerInvariant();
        var (tokenHash, tokenSalt) = SecurityHashing.HashOtp(secret);
        var expiresAt = DateTime.UtcNow.AddMinutes(10);

        _db.AdminOtpChallenges.Add(new AdminOtpChallenge
        {
            AdminUserId = user.Id,
            ChallengeToken = $"localreset:{tokenId}",
            OtpHash = tokenHash,
            OtpSalt = tokenSalt,
            ExpiresAtUtc = expiresAt,
            IsUsed = false,
            AttemptCount = 0,
            MaxAttempts = 5,
            CreatedAtUtc = DateTime.UtcNow,
            RequestIp = ipAddress
        });

        await RecordAuditAsync(user.Email, "LocalPasswordResetEmailVerified", ipAddress, $"Local dev email verified; reset token issued (expires {expiresAt:O}).");
        await _db.SaveChangesAsync(ct);

        return new AuthStepResult(true, 200, "Email verified. Enter your new password below.",
            new
            {
                email = user.Email,
                resetToken = $"{tokenId}.{secret}",
                expiresInSeconds = 600,
                message = "Email verified. Enter your new password below."
            });
    }

    public async Task<AuthStepResult> DirectResetPasswordLocalAsync(AdminDirectResetPasswordRequest request, string ipAddress, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 8)
            return new AuthStepResult(false, 400, "New password must be at least 8 characters long.");

        if (!string.Equals(request.NewPassword, request.ConfirmPassword, StringComparison.Ordinal))
            return new AuthStepResult(false, 400, "New password and confirmation do not match.");

        var parts = request.ResetToken.Trim().Split('.', 2);
        if (parts.Length != 2 || string.IsNullOrWhiteSpace(parts[0]) || string.IsNullOrWhiteSpace(parts[1]))
            return new AuthStepResult(false, 400, "Invalid or expired reset session. Please verify your email again.");

        var tokenId = parts[0];
        var secret = parts[1];
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await _db.AdminUsers.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail && u.IsActive, ct);
        if (user == null)
            return new AuthStepResult(false, 400, "Invalid email address. Please verify your email again.");

        var challengeKey = $"localreset:{tokenId}";
        var challenge = await _db.AdminOtpChallenges
            .FirstOrDefaultAsync(c => c.AdminUserId == user.Id && c.ChallengeToken == challengeKey && !c.IsUsed, ct);

        if (challenge == null || challenge.ExpiresAtUtc <= DateTime.UtcNow)
            return new AuthStepResult(false, 400, "Your email verification has expired. Please verify your email again.");

        if (challenge.AttemptCount >= challenge.MaxAttempts)
            return new AuthStepResult(false, 429, "Maximum reset attempts exceeded. Please verify your email again.");

        if (!SecurityHashing.VerifyOtp(secret, challenge.OtpHash, challenge.OtpSalt))
        {
            challenge.AttemptCount++;
            if (challenge.AttemptCount >= challenge.MaxAttempts) challenge.IsUsed = true;
            await RecordAuditAsync(user.Email, "LocalPasswordResetFailed", ipAddress, $"Invalid local reset token attempt {challenge.AttemptCount}/{challenge.MaxAttempts}.");
            await _db.SaveChangesAsync(ct);
            return new AuthStepResult(false, 401, "Invalid or expired reset session. Please verify your email again.");
        }

        challenge.IsUsed = true;
        challenge.UsedAtUtc = DateTime.UtcNow;

        var (hash, salt) = SecurityHashing.HashPassword(request.NewPassword);
        user.PasswordHash = hash;
        user.PasswordSalt = salt;
        user.FailedLoginAttempts = 0;
        user.LockoutUntilUtc = null;

        await RecordAuditAsync(user.Email, "LocalPasswordResetCompleted", ipAddress, "Admin password reset via local dev email verification.");
        await _db.SaveChangesAsync(ct);

        return new AuthStepResult(true, 200, "Password reset successfully. You can now sign in with your new password.",
            new { message = "Password reset successfully. You can now sign in with your new password." });
    }

    private async Task<AuthStepResult?> CheckOtpRateLimitAsync(int adminUserId, string email, string ipAddress)
    {
        var windowStart = DateTime.UtcNow.Subtract(OtpRateWindow);
        var recentChallenges = await _db.AdminOtpChallenges
            .Where(c => c.AdminUserId == adminUserId && c.CreatedAtUtc >= windowStart)
            .OrderByDescending(c => c.CreatedAtUtc)
            .ToListAsync();

        if (recentChallenges.Count >= MaxOtpIssuesPerWindow)
        {
            await RecordAuditAsync(email, "OtpRateLimited", ipAddress, "Exceeded OTP issuance window limit.");
            return new AuthStepResult(false, 429,
                "Too many OTP requests. Please wait a few minutes before trying again.");
        }

        var latest = recentChallenges.FirstOrDefault();
        if (latest != null && DateTime.UtcNow - latest.CreatedAtUtc < OtpCooldown)
        {
            var waitSec = Math.Ceiling((OtpCooldown - (DateTime.UtcNow - latest.CreatedAtUtc)).TotalSeconds);
            await RecordAuditAsync(email, "OtpRateLimited", ipAddress, $"Cooldown active ({waitSec}s remaining).");
            return new AuthStepResult(false, 429,
                $"Please wait {waitSec} second(s) before requesting another OTP.");
        }

        return null;
    }

    private async Task<AdminOtpChallenge> IssueOtpChallengeAsync(AdminUser user, string ipAddress)
    {
        var otp = SecurityHashing.GenerateNumericOtp(6);
        var (otpHash, otpSalt) = SecurityHashing.HashOtp(otp);
        var challengeToken = Convert.ToHexString(RandomNumberGenerator.GetBytes(24)).ToLowerInvariant();

        var challenge = new AdminOtpChallenge
        {
            AdminUserId = user.Id,
            ChallengeToken = challengeToken,
            OtpHash = otpHash,
            OtpSalt = otpSalt,
            ExpiresAtUtc = DateTime.UtcNow.Add(OtpExpiry),
            IsUsed = false,
            AttemptCount = 0,
            MaxAttempts = 5,
            CreatedAtUtc = DateTime.UtcNow,
            RequestIp = ipAddress
        };

        _db.AdminOtpChallenges.Add(challenge);
        await RecordAuditAsync(user.Email, "OtpIssued", ipAddress, $"OTP challenge expires at {challenge.ExpiresAtUtc:O}");

        var body = $"""
            Divya Traders Showroom Admin Security
            -------------------------------------
            Your one-time verification code is: {otp}

            This code expires in 5 minutes and can only be used once.
            Request IP: {ipAddress}
            If you did not initiate this login, secure your admin account immediately.
            """;

        await _emailQueue.EnqueueAsync(user.Email, "Divya Traders Admin — 2FA Verification Code", body, "AdminOtp");
        _logger.LogInformation("[ADMIN 2FA OTP] Issued for {Email}: {Otp} (Expires {Expires:HH:mm:ss} UTC)", user.Email, otp, challenge.ExpiresAtUtc);

        return challenge;
    }

    private (string Token, DateTime ExpiresAtUtc) GenerateJwtToken(AdminUser user)
    {
        var secret = _config["Jwt:Key"] ?? "LOCAL-DEVELOPMENT-ONLY-CHANGE-ME";
        var issuer = _config["Jwt:Issuer"] ?? "DivyaTraders.Api";
        var audience = _config["Jwt:Audience"] ?? "DivyaTraders.Admin";

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiresAt = DateTime.UtcNow.AddHours(8);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim("amr", "pwd+otp")
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expiresAt,
            signingCredentials: creds
        );

        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAt);
    }

    private Task RecordAuditAsync(string email, string eventType, string ipAddress, string details)
    {
        _db.AdminAuthAuditLogs.Add(new AdminAuthAuditLog
        {
            Email = email,
            EventType = eventType,
            IpAddress = ipAddress,
            Details = details,
            CreatedAtUtc = DateTime.UtcNow
        });
        return Task.CompletedTask;
    }

    private static string MaskEmail(string email)
    {
        var parts = email.Split('@');
        if (parts.Length != 2) return "***";
        var local = parts[0];
        var visible = local.Length <= 2 ? local[..1] : local[..2];
        return $"{visible}***@{parts[1]}";
    }
}
