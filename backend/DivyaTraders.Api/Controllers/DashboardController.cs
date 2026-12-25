using DivyaTraders.Api.Extensions;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Application.DTOs.Responses.Dashboard;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Authorize(Roles = Roles.ShowroomAdmin)]
[Route("api/admin")]
public class DashboardController : ControllerBase
{
    private static readonly HashSet<string> AllowedUploadExtensions = new(StringComparer.OrdinalIgnoreCase)
        { ".jpg", ".jpeg", ".png", ".webp", ".pdf" };

    private readonly IDashboardService _dashboardService;
    private readonly IShowroomService _showroomService;
    private readonly IWebHostEnvironment _env;

    public DashboardController(
        IDashboardService dashboardService,
        IShowroomService showroomService,
        IWebHostEnvironment env)
    {
        _dashboardService = dashboardService;
        _showroomService = showroomService;
        _env = env;
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<ApiResponse<DashboardStatsResponse>>> GetDashboard(CancellationToken ct) =>
        Ok(ApiResponse<DashboardStatsResponse>.Ok(await _dashboardService.GetDashboardAsync(ct), "Dashboard stats retrieved successfully."));

    [HttpGet("audit-logs")]
    public async Task<ActionResult<ApiResponse<PagedResponse<AdminAuthAuditLog>>>> GetAuditLogs([FromQuery] PaginationRequest request, CancellationToken ct) =>
        Ok(ApiResponse<PagedResponse<AdminAuthAuditLog>>.Ok(await _showroomService.GetPagedAuditLogsAsync(request, ct), "Audit logs retrieved successfully."));

    [HttpGet("email-outbox")]
    public async Task<ActionResult<ApiResponse<PagedResponse<EmailOutboxRecord>>>> GetEmailOutbox([FromQuery] PaginationRequest request, CancellationToken ct) =>
        Ok(ApiResponse<PagedResponse<EmailOutboxRecord>>.Ok(await _showroomService.GetPagedEmailOutboxAsync(request, ct), "Email outbox retrieved successfully."));

    [HttpPost("uploads")]
    [RequestSizeLimit(25 * 1024 * 1024)]
    public async Task<ActionResult<ApiResponse<object>>> UploadAsset(IFormFile file, [FromQuery] string folder = "products", CancellationToken ct = default)
    {
        if (file == null || file.Length == 0)
            return BadRequest(ApiResponse<object>.Fail("No file was uploaded."));

        var ext = Path.GetExtension(file.FileName);
        if (!AllowedUploadExtensions.Contains(ext))
            return BadRequest(ApiResponse<object>.Fail("Only JPG, PNG, WEBP images and PDF documents are permitted."));

        var safeFolder = JsonMappingHelper.Slugify(folder);
        if (string.IsNullOrWhiteSpace(safeFolder)) safeFolder = "general";

        var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        var targetDir = Path.Combine(webRoot, "uploads", safeFolder);
        Directory.CreateDirectory(targetDir);

        var isPdf = ext.Equals(".pdf", StringComparison.OrdinalIgnoreCase);
        if (isPdf)
        {
            var pdfName = $"{DateTime.UtcNow:yyyyMMddHHmmss}-{Guid.NewGuid().ToString("N")[..8]}.pdf";
            var pdfPath = Path.Combine(targetDir, pdfName);
            await using (var stream = System.IO.File.Create(pdfPath))
            {
                await file.CopyToAsync(stream, ct);
            }
            return Ok(ApiResponse<object>.Ok(
                new { url = $"/uploads/{safeFolder}/{pdfName}", fileName = pdfName, originalBytes = file.Length, compressedBytes = file.Length, savedPercent = 0 },
                "File uploaded successfully."));
        }

        byte[] rawBytes;
        await using (var ms = new MemoryStream())
        {
            await file.CopyToAsync(ms, ct);
            rawBytes = ms.ToArray();
        }

        var maxDimension = safeFolder.Equals("banners", StringComparison.OrdinalIgnoreCase) ? 1920 : 1600;
        var optimized = ImageOptimizationHelper.Optimize(rawBytes, ext, maxDimension);
        if (optimized == null)
            return BadRequest(ApiResponse<object>.Fail("The uploaded file is not a valid JPG, PNG, or WEBP image."));

        var fileName = $"{DateTime.UtcNow:yyyyMMddHHmmss}-{Guid.NewGuid().ToString("N")[..8]}{optimized.Extension}";
        var fullPath = Path.Combine(targetDir, fileName);
        await System.IO.File.WriteAllBytesAsync(fullPath, optimized.Bytes, ct);

        return Ok(ApiResponse<object>.Ok(
            new
            {
                url = $"/uploads/{safeFolder}/{fileName}",
                fileName,
                originalBytes = optimized.OriginalBytes,
                compressedBytes = optimized.CompressedBytes,
                savedPercent = optimized.SavedPercent,
                width = optimized.Width,
                height = optimized.Height
            },
            optimized.SavedPercent > 0
                ? $"Image uploaded & compressed ({optimized.SavedPercent}% smaller)."
                : "Image uploaded successfully."));
    }
}
