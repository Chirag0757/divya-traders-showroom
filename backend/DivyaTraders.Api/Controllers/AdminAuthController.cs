using System.Security.Claims;
using DivyaTraders.Api.DTOs;
using DivyaTraders.Api.Services;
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
    public async Task<IActionResult> Login([FromBody] AdminLoginRequest request)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.InitiatePasswordLoginAsync(request, ip);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [HttpPost("direct-login")]
    public async Task<IActionResult> DirectLogin([FromBody] AdminDirectLoginRequest request)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.DirectPasswordLoginAsync(request, ip);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [HttpPost("verify-otp")]
    public async Task<IActionResult> VerifyOtp([FromBody] AdminVerifyOtpRequest request)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.VerifyOtpAsync(request, ip);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [HttpPost("resend-otp")]
    public async Task<IActionResult> ResendOtp([FromBody] AdminResendOtpRequest request)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _authService.ResendOtpAsync(request, ip);
        return StatusCode(result.StatusCode, result.Payload ?? new { message = result.Message });
    }

    [Authorize(Roles = "ShowroomAdmin")]
    [HttpGet("me")]
    public IActionResult GetCurrentAdmin()
    {
        return Ok(new
        {
            email = User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirstValue("email"),
            fullName = User.Identity?.Name,
            role = User.FindFirstValue(ClaimTypes.Role)
        });
    }
}
