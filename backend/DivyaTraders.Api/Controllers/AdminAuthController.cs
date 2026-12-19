using System.Security.Claims;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Application.DTOs.Requests.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/admin/auth")]
public class AdminAuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AdminAuthController(IAuthService authService)
    {
        _authService = authService;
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

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpGet("me")]
    public Task<IActionResult> GetCurrentAdmin(CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        IActionResult response = Ok(new
        {
            email = User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirstValue("email"),
            fullName = User.Identity?.Name,
            role = User.FindFirstValue(ClaimTypes.Role)
        });
        return Task.FromResult(response);
    }
}
