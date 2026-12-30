using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Security.Claims;
using DivyaTraders.Application.DTOs.Requests.Auth;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/admin/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IWebHostEnvironment _env;
    private readonly IConfiguration _config;

    public AuthController(IAuthService authService, IWebHostEnvironment env, IConfiguration config)
    {
        _authService = authService;
        _env = env;
        _config = config;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] AdminLoginRequest request, CancellationToken ct)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.InitiatePasswordLoginAsync(request, ip, ct);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [HttpPost("direct-login")]
    public async Task<IActionResult> DirectLogin([FromBody] AdminDirectLoginRequest request, CancellationToken ct)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.DirectPasswordLoginAsync(request, ip, ct);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [HttpPost("verify-otp")]
    public async Task<IActionResult> VerifyOtp([FromBody] AdminVerifyOtpRequest request, CancellationToken ct)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.VerifyOtpAsync(request, ip, ct);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [HttpPost("resend-otp")]
    public async Task<IActionResult> ResendOtp([FromBody] AdminResendOtpRequest request, CancellationToken ct)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.ResendOtpAsync(request, ip, ct);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [HttpGet("recovery-mode")]
    public IActionResult GetRecoveryMode()
    {
        var smtpConfigured = IsSmtpConfigured();
        var mode = IsDirectLocalResetAllowed() ? "direct-local" : "otp";
        return Ok(new { mode, smtpConfigured });
    }

    [HttpPost("verify-reset-email")]
    public async Task<IActionResult> VerifyResetEmail([FromBody] AdminVerifyResetEmailRequest request, CancellationToken ct)
    {
        if (!IsDirectLocalResetAllowed())
            return StatusCode(403, new { message = "Direct email-only password reset is only available in local development when SMTP is not configured. Please use the email verification code flow." });

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.VerifyResetEmailLocalAsync(request, ip, ct);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [HttpPost("direct-reset-password")]
    public async Task<IActionResult> DirectResetPassword([FromBody] AdminDirectResetPasswordRequest request, CancellationToken ct)
    {
        if (!IsDirectLocalResetAllowed())
            return StatusCode(403, new { message = "Direct email-only password reset is only available in local development when SMTP is not configured. Please use the email verification code flow." });

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.DirectResetPasswordLocalAsync(request, ip, ct);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] AdminForgotPasswordRequest request, CancellationToken ct)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.ForgotPasswordAsync(request, ip, ct);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] AdminResetPasswordRequest request, CancellationToken ct)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.ResetPasswordAsync(request, ip, ct);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] AdminUpdateProfileRequest request, CancellationToken ct)
    {
        if (!TryGetAdminId(out var adminId))
            return Unauthorized(new { message = "Invalid admin session." });

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.UpdateProfileAsync(adminId, request, ip, ct);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] AdminChangePasswordRequest request, CancellationToken ct)
    {
        if (!TryGetAdminId(out var adminId))
            return Unauthorized(new { message = "Invalid admin session." });

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.ChangePasswordAsync(adminId, request, ip, ct);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpGet("me")]
    public IActionResult GetCurrentAdmin() =>
        Ok(new
        {
            email = User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirstValue("email"),
            fullName = User.Identity?.Name,
            role = User.FindFirstValue(ClaimTypes.Role)
        });

    private bool TryGetAdminId(out int adminId)
    {
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);
        return int.TryParse(sub, out adminId);
    }

    private bool IsSmtpConfigured()
    {
        var smtpHost = _config["Smtp:Host"];
        if (string.IsNullOrWhiteSpace(smtpHost))
            return false;

        if (smtpHost.Contains("gmail.com", StringComparison.OrdinalIgnoreCase))
        {
            return !string.IsNullOrWhiteSpace(_config["Smtp:Username"]) &&
                   !string.IsNullOrWhiteSpace(_config["Smtp:Password"]);
        }

        return true;
    }

    private bool IsDirectLocalResetAllowed()
    {
        if (!_env.IsDevelopment())
            return false;

        if (IsSmtpConfigured())
            return false;

        var host = Request.Host.Host;
        if (!string.Equals(host, "localhost", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(host, "127.0.0.1", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(host, "::1", StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        if (Request.Headers.ContainsKey("Forwarded"))
            return false;

        if (!IsLoopbackAddress(HttpContext.Connection.RemoteIpAddress))
            return false;

        if (Request.Headers.TryGetValue("X-Real-IP", out var realIpValues))
        {
            foreach (var raw in realIpValues)
            {
                if (!IPAddress.TryParse(raw?.Trim(), out var realIp) || !IsLoopbackAddress(realIp))
                    return false;
            }
        }

        if (Request.Headers.TryGetValue("X-Forwarded-For", out var forwardedValues))
        {
            foreach (var header in forwardedValues)
            {
                if (string.IsNullOrWhiteSpace(header)) continue;
                foreach (var entry in header.Split(',', StringSplitOptions.RemoveEmptyEntries))
                {
                    if (!IPAddress.TryParse(entry.Trim(), out var forwardedIp) || !IsLoopbackAddress(forwardedIp))
                        return false;
                }
            }
        }

        return true;
    }

    private static bool IsLoopbackAddress(IPAddress? address)
    {
        if (address == null) return false;
        var normalized = address.IsIPv4MappedToIPv6 ? address.MapToIPv4() : address;
        return IPAddress.IsLoopback(normalized);
    }
}
