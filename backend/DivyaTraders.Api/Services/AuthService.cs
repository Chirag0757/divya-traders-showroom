using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using DivyaTraders.Api.Data;
using DivyaTraders.Api.DTOs;
using DivyaTraders.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace DivyaTraders.Api.Services;

public record AuthStepResult(bool Success, int StatusCode, string Message, object? Payload = null);

public interface IAuthService
{
    Task<AuthStepResult> InitiatePasswordLoginAsync(AdminLoginRequest request, string ipAddress);
    Task<AuthStepResult> DirectPasswordLoginAsync(AdminDirectLoginRequest request, string ipAddress);
    Task<AuthStepResult> VerifyOtpAsync(AdminVerifyOtpRequest request, string ipAddress);
    Task<AuthStepResult> ResendOtpAsync(AdminResendOtpRequest request, string ipAddress);
}

public class AuthService : IAuthService
{
    private const int MaxFailedAttempts = 5;
    private static readonly TimeSpan LockoutDuration = TimeSpan.FromMinutes(15);
    private static readonly TimeSpan OtpExpiry = TimeSpan.FromMinutes(5);
    private static readonly TimeSpan OtpCooldown = TimeSpan.FromSeconds(30);
    private const int MaxOtpIssuesPerWindow = 5;
    private static readonly TimeSpan OtpRateWindow = TimeSpan.FromMinutes(15);

    private readonly AppDbContext _db;
    private readonly IEmailQueueService _emailQueue;
    private readonly IConfiguration _config;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        AppDbContext db,
        IEmailQueueService emailQueue,
        IConfiguration config,
        ILogger<AuthService> logger)
    {
        _db = db;
        _emailQueue = emailQueue;
        _config = config;
        _logger = logger;
    }

    public async Task<AuthStepResult> InitiatePasswordLoginAsync(AdminLoginRequest request, string ipAddress)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await _db.AdminUsers.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail);

        if (user == null || !user.IsActive)
        {
            await RecordAuditAsync(normalizedEmail, "PasswordFailed", ipAddress, "Unknown or inactive admin email.");
            return new AuthStepResult(false, StatusCodes.Status401Unauthorized, "Invalid email or password.");
        }

        if (user.LockoutUntilUtc.HasValue && user.LockoutUntilUtc.Value > DateTime.UtcNow)
        {
            var remaining = Math.Ceiling((user.LockoutUntilUtc.Value - DateTime.UtcNow).TotalMinutes);
            await RecordAuditAsync(normalizedEmail, "AccountLocked", ipAddress, "Login attempt during active lockout.");
            return new AuthStepResult(false, StatusCodes.Status423Locked,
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
            return new AuthStepResult(false, StatusCodes.Status401Unauthorized, "Invalid email or password.");
        }

        // Password succeeded — reset password failure counter, enforce OTP rate limit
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

        return new AuthStepResult(true, StatusCodes.Status200OK, response.Message, response);
    }

    public async Task<AuthStepResult> DirectPasswordLoginAsync(AdminDirectLoginRequest request, string ipAddress)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await _db.AdminUsers.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail);

        if (user == null || !user.IsActive)
        {
            await RecordAuditAsync(normalizedEmail, "DirectLoginFailed", ipAddress, "Unknown or inactive admin ID.");
            await _db.SaveChangesAsync();
            return new AuthStepResult(false, StatusCodes.Status401Unauthorized, "Invalid admin ID or password.");
        }

        if (user.LockoutUntilUtc.HasValue && user.LockoutUntilUtc.Value > DateTime.UtcNow)
        {
            var remaining = Math.Ceiling((user.LockoutUntilUtc.Value - DateTime.UtcNow).TotalMinutes);
            await RecordAuditAsync(normalizedEmail, "AccountLocked", ipAddress, "Direct login attempt during active lockout.");
            await _db.SaveChangesAsync();
            return new AuthStepResult(false, StatusCodes.Status423Locked,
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
            return new AuthStepResult(false, StatusCodes.Status401Unauthorized, "Invalid admin ID or password.");
        }

        user.FailedLoginAttempts = 0;
        user.LockoutUntilUtc = null;
        user.LastLoginUtc = DateTime.UtcNow;

        await RecordAuditAsync(user.Email, "DirectLoginVerified", ipAddress, "Admin ID & password verified; JWT issued.");
        await _db.SaveChangesAsync();

        var (token, expiresAtUtc) = GenerateJwtToken(user);
        return new AuthStepResult(true, StatusCodes.Status200OK, "Authentication successful.",
            new AdminAuthSuccessResponse(token, expiresAtUtc, user.Email, user.FullName, user.Role));
    }

    public async Task<AuthStepResult> VerifyOtpAsync(AdminVerifyOtpRequest request, string ipAddress)
    {
        var challenge = await _db.AdminOtpChallenges
            .Include(c => c.AdminUser)
            .FirstOrDefaultAsync(c => c.ChallengeToken == request.ChallengeToken);

        if (challenge == null || challenge.AdminUser == null)
        {
            return new AuthStepResult(false, StatusCodes.Status401Unauthorized, "Invalid or unknown OTP challenge.");
        }

        var user = challenge.AdminUser;
        if (!user.IsActive)
        {
            return new AuthStepResult(false, StatusCodes.Status403Forbidden, "Admin account is disabled.");
        }

        if (user.LockoutUntilUtc.HasValue && user.LockoutUntilUtc.Value > DateTime.UtcNow)
        {
            return new AuthStepResult(false, StatusCodes.Status423Locked, "Account is locked due to excessive failed verification attempts.");
        }

        if (challenge.IsUsed)
        {
            await RecordAuditAsync(user.Email, "OtpFailed", ipAddress, "Attempted reuse of consumed OTP challenge.");
            await _db.SaveChangesAsync();
            return new AuthStepResult(false, StatusCodes.Status400BadRequest, "This OTP has already been used. Please sign in again.");
        }

        if (challenge.ExpiresAtUtc <= DateTime.UtcNow)
        {
            await RecordAuditAsync(user.Email, "OtpFailed", ipAddress, "Attempted verification with expired OTP.");
            await _db.SaveChangesAsync();
            return new AuthStepResult(false, StatusCodes.Status400BadRequest, "OTP has expired. Request a new code or sign in again.");
        }

        if (challenge.AttemptCount >= challenge.MaxAttempts)
        {
            return new AuthStepResult(false, StatusCodes.Status429TooManyRequests, "Maximum OTP verification attempts exceeded.");
        }

        if (!SecurityHashing.VerifyOtp(request.Otp.Trim(), challenge.OtpHash, challenge.OtpSalt))
        {
            challenge.AttemptCount++;
            if (challenge.AttemptCount >= challenge.MaxAttempts)
            {
                challenge.IsUsed = true; // Invalidate challenge permanently
                user.LockoutUntilUtc = DateTime.UtcNow.Add(LockoutDuration);
                await RecordAuditAsync(user.Email, "AccountLocked", ipAddress, "Locked after max failed OTP attempts.");
                await _db.SaveChangesAsync();
                return new AuthStepResult(false, StatusCodes.Status423Locked,
                    "Too many invalid OTP attempts. Account locked for 15 minutes.");
            }

            await RecordAuditAsync(user.Email, "OtpFailed", ipAddress, $"Invalid OTP attempt {challenge.AttemptCount}/{challenge.MaxAttempts}.");
            await _db.SaveChangesAsync();
            var remainingAttempts = challenge.MaxAttempts - challenge.AttemptCount;
            return new AuthStepResult(false, StatusCodes.Status401Unauthorized,
                $"Invalid OTP code. {remainingAttempts} attempt(s) remaining.");
        }

        // Valid single-use OTP
        challenge.IsUsed = true;
        challenge.UsedAtUtc = DateTime.UtcNow;
        user.LastLoginUtc = DateTime.UtcNow;
        user.FailedLoginAttempts = 0;
        user.LockoutUntilUtc = null;

        await RecordAuditAsync(user.Email, "OtpVerified", ipAddress, "2FA OTP verified; admin JWT issued.");
        await _db.SaveChangesAsync();

        var (token, expiresAtUtc) = GenerateJwtToken(user);
        return new AuthStepResult(true, StatusCodes.Status200OK, "Authentication successful.",
            new AdminAuthSuccessResponse(token, expiresAtUtc, user.Email, user.FullName, user.Role));
    }

    public async Task<AuthStepResult> ResendOtpAsync(AdminResendOtpRequest request, string ipAddress)
    {
        var existing = await _db.AdminOtpChallenges
            .Include(c => c.AdminUser)
            .FirstOrDefaultAsync(c => c.ChallengeToken == request.ChallengeToken);

        if (existing?.AdminUser == null || !existing.AdminUser.IsActive)
        {
            return new AuthStepResult(false, StatusCodes.Status400BadRequest, "Invalid session token. Please log in again.");
        }

        var user = existing.AdminUser;
        if (user.LockoutUntilUtc.HasValue && user.LockoutUntilUtc.Value > DateTime.UtcNow)
        {
            return new AuthStepResult(false, StatusCodes.Status423Locked, "Account is currently locked.");
        }

        var rateLimit = await CheckOtpRateLimitAsync(user.Id, user.Email, ipAddress);
        if (rateLimit != null)
        {
            await _db.SaveChangesAsync();
            return rateLimit;
        }

        // Invalidate previous unconsumed challenge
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
        return new AuthStepResult(true, StatusCodes.Status200OK, response.Message, response);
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
            return new AuthStepResult(false, StatusCodes.Status429TooManyRequests,
                "Too many OTP requests. Please wait a few minutes before trying again.");
        }

        var latest = recentChallenges.FirstOrDefault();
        if (latest != null && DateTime.UtcNow - latest.CreatedAtUtc < OtpCooldown)
        {
            var waitSec = Math.Ceiling((OtpCooldown - (DateTime.UtcNow - latest.CreatedAtUtc)).TotalSeconds);
            await RecordAuditAsync(email, "OtpRateLimited", ipAddress, $"Cooldown active ({waitSec}s remaining).");
            return new AuthStepResult(false, StatusCodes.Status429TooManyRequests,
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
