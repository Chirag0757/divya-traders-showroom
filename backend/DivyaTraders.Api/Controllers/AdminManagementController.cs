using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Catalog;
using DivyaTraders.Application.DTOs.Requests.Category;
using DivyaTraders.Application.DTOs.Requests.Inquiry;
using DivyaTraders.Application.DTOs.Requests.PacardService;
using DivyaTraders.Application.DTOs.Requests.Product;
using DivyaTraders.Application.DTOs.Requests.Surface;
using DivyaTraders.Application.DTOs.Responses.Category;
using DivyaTraders.Application.DTOs.Responses.Dashboard;
using DivyaTraders.Application.DTOs.Responses.PacardService;
using DivyaTraders.Application.DTOs.Responses.Product;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Authorize(Roles = Roles.ShowroomAdmin)]
[Route("api/admin")]
public class AdminManagementController : ControllerBase
{
    private static readonly HashSet<string> AllowedUploadExtensions = new(StringComparer.OrdinalIgnoreCase)
        { ".jpg", ".jpeg", ".png", ".webp", ".pdf" };

    private readonly IDashboardService _dashboardService;
    private readonly ICategoryService _categoryService;
    private readonly IProductService _productService;
    private readonly IPacardServiceManager _pacardService;
    private readonly ICatalogService _catalogService;
    private readonly IInquiryService _inquiryService;
    private readonly IShowroomService _showroomService;
    private readonly IWebHostEnvironment _env;

    public AdminManagementController(
        IDashboardService dashboardService,
        ICategoryService categoryService,
        IProductService productService,
        IPacardServiceManager pacardService,
        ICatalogService catalogService,
        IInquiryService inquiryService,
        IShowroomService showroomService,
        IWebHostEnvironment env)
    {
        _dashboardService = dashboardService;
        _categoryService = categoryService;
        _productService = productService;
        _pacardService = pacardService;
        _catalogService = catalogService;
        _inquiryService = inquiryService;
        _showroomService = showroomService;
        _env = env;
    }

    // ==================== DASHBOARD ====================

    [HttpGet("dashboard")]
    public async Task<ActionResult<DashboardStatsResponse>> GetDashboard(CancellationToken ct) =>
        Ok(await _dashboardService.GetDashboardAsync(ct));

    // ==================== FILE UPLOADS ====================

    [HttpPost("uploads")]
    [RequestSizeLimit(15 * 1024 * 1024)]
    public async Task<IActionResult> UploadAsset(IFormFile file, [FromQuery] string folder = "products", CancellationToken ct = default)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "No file was uploaded." });

        var ext = Path.GetExtension(file.FileName);
        if (!AllowedUploadExtensions.Contains(ext))
            return BadRequest(new { message = "Only JPG, PNG, WEBP images and PDF documents are permitted." });

        var safeFolder = JsonMappingHelper.Slugify(folder);
        if (string.IsNullOrWhiteSpace(safeFolder)) safeFolder = "general";

        var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        var targetDir = Path.Combine(webRoot, "uploads", safeFolder);
        Directory.CreateDirectory(targetDir);

        var fileName = $"{DateTime.UtcNow:yyyyMMddHHmmss}-{Guid.NewGuid().ToString("N")[..8]}{ext.ToLowerInvariant()}";
        var fullPath = Path.Combine(targetDir, fileName);

        await using (var stream = System.IO.File.Create(fullPath))
        {
            await file.CopyToAsync(stream, ct);
        }

        return Ok(new { url = $"/uploads/{safeFolder}/{fileName}", fileName });
    }

    // ==================== CATEGORIES CRUD ====================

    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<CategoryResponse>>> GetAllCategories(CancellationToken ct) =>
        Ok(await _categoryService.GetAllAsync(activeOnly: false, ct));

    [HttpPost("categories")]
    public async Task<ActionResult<CategoryResponse>> CreateCategory([FromBody] CreateCategoryRequest req, CancellationToken ct)
    {
        var created = await _categoryService.CreateAsync(req, ct);
        return CreatedAtAction(nameof(GetAllCategories), new { id = created.Id }, created);
    }

    [HttpPut("categories/{id:int}")]
    public async Task<ActionResult<CategoryResponse>> UpdateCategory(int id, [FromBody] UpdateCategoryRequest req, CancellationToken ct) =>
        Ok(await _categoryService.UpdateAsync(id, req, ct));

    [HttpDelete("categories/{id:int}")]
    public async Task<IActionResult> DeleteCategory(int id, CancellationToken ct)
    {
        await _categoryService.DeleteAsync(id, ct);
        return Ok(new { message = "Category deleted." });
    }

    // ==================== PRODUCTS CRUD + SOFT DELETE ====================

    [HttpGet("products")]
    public async Task<ActionResult<IEnumerable<ProductResponse>>> GetAllProducts([FromQuery] int? categoryId, CancellationToken ct) =>
        Ok(await _productService.GetAllAsync(categoryId, ct));

    [HttpPost("products")]
    public async Task<ActionResult<ProductResponse>> CreateProduct([FromBody] CreateProductRequest req, CancellationToken ct)
    {
        var created = await _productService.CreateAsync(req, ct);
        return CreatedAtAction(nameof(GetAllProducts), new { id = created.Id }, created);
    }

    [HttpPut("products/{id:int}")]
    public async Task<ActionResult<ProductResponse>> UpdateProduct(int id, [FromBody] UpdateProductRequest req, CancellationToken ct) =>
        Ok(await _productService.UpdateAsync(id, req, ct));

    [HttpPatch("products/{id:int}/visibility")]
    public async Task<IActionResult> ToggleProductVisibility(int id, [FromBody] UpdateProductVisibilityRequest req, CancellationToken ct) =>
        Ok(await _productService.UpdateVisibilityAsync(id, req, ct));

    [HttpDelete("products/{id:int}")]
    public async Task<IActionResult> SoftDeleteProduct(int id, CancellationToken ct)
    {
        await _productService.DeleteAsync(id, ct);
        return Ok(new { message = "Product soft-deleted." });
    }

    // ==================== PACARD SERVICES CRUD ====================

    [HttpGet("services")]
    public async Task<ActionResult<IEnumerable<PacardServiceResponse>>> GetAllServices(CancellationToken ct) =>
        Ok(await _pacardService.GetAllAsync(activeOnly: false, ct));

    [HttpPost("services")]
    public async Task<ActionResult<PacardServiceResponse>> CreateService([FromBody] CreatePacardServiceRequest req, CancellationToken ct) =>
        Ok(await _pacardService.CreateAsync(req, ct));

    [HttpPut("services/{id:int}")]
    public async Task<ActionResult<PacardServiceResponse>> UpdateService(int id, [FromBody] UpdatePacardServiceRequest req, CancellationToken ct) =>
        Ok(await _pacardService.UpdateAsync(id, req, ct));

    [HttpDelete("services/{id:int}")]
    public async Task<IActionResult> DeleteService(int id, CancellationToken ct)
    {
        await _pacardService.DeleteAsync(id, ct);
        return Ok(new { message = "PACARD service deleted." });
    }

    // ==================== CMS MANAGEMENT ====================

    [HttpGet("banners")]
    public async Task<IActionResult> GetBanners(CancellationToken ct) =>
        Ok(await _showroomService.GetBannersAsync(activeOnly: false, ct));

    [HttpPost("banners")]
    public async Task<IActionResult> CreateBanner([FromBody] HeroBanner banner, CancellationToken ct) =>
        Ok(await _showroomService.CreateBannerAsync(banner, ct));

    [HttpPut("banners/{id:int}")]
    public async Task<IActionResult> UpdateBanner(int id, [FromBody] HeroBanner input, CancellationToken ct) =>
        Ok(await _showroomService.UpdateBannerAsync(id, input, ct));

    [HttpDelete("banners/{id:int}")]
    public async Task<IActionResult> DeleteBanner(int id, CancellationToken ct)
    {
        await _showroomService.DeleteBannerAsync(id, ct);
        return Ok(new { message = "Banner removed." });
    }

    [HttpGet("achievements")]
    public async Task<IActionResult> GetAchievements(CancellationToken ct) =>
        Ok(await _showroomService.GetAchievementsAsync(activeOnly: false, ct));

    [HttpPost("achievements")]
    public async Task<IActionResult> CreateAchievement([FromBody] AchievementStat stat, CancellationToken ct) =>
        Ok(await _showroomService.CreateAchievementAsync(stat, ct));

    [HttpPut("achievements/{id:int}")]
    public async Task<IActionResult> UpdateAchievement(int id, [FromBody] AchievementStat input, CancellationToken ct) =>
        Ok(await _showroomService.UpdateAchievementAsync(id, input, ct));

    [HttpDelete("achievements/{id:int}")]
    public async Task<IActionResult> DeleteAchievement(int id, CancellationToken ct)
    {
        await _showroomService.DeleteAchievementAsync(id, ct);
        return Ok(new { message = "Achievement deleted." });
    }

    [HttpGet("features")]
    public async Task<IActionResult> GetFeatures(CancellationToken ct) =>
        Ok(await _showroomService.GetFeaturesAsync(activeOnly: false, ct));

    [HttpPost("features")]
    public async Task<IActionResult> CreateFeature([FromBody] TileFeature feature, CancellationToken ct) =>
        Ok(await _showroomService.CreateFeatureAsync(feature, ct));

    [HttpPut("features/{id:int}")]
    public async Task<IActionResult> UpdateFeature(int id, [FromBody] TileFeature input, CancellationToken ct) =>
        Ok(await _showroomService.UpdateFeatureAsync(id, input, ct));

    [HttpDelete("features/{id:int}")]
    public async Task<IActionResult> DeleteFeature(int id, CancellationToken ct)
    {
        await _showroomService.DeleteFeatureAsync(id, ct);
        return Ok(new { message = "Feature deleted." });
    }

    [HttpGet("surfaces")]
    public async Task<IActionResult> GetSurfaces(CancellationToken ct) =>
        Ok(await _showroomService.GetSurfacesAsync(activeOnly: false, ct));

    [HttpPut("surfaces/{id:int}")]
    public async Task<IActionResult> UpdateSurface(int id, [FromBody] UpdateSurfaceRequest req, CancellationToken ct) =>
        Ok(await _showroomService.UpdateSurfaceAsync(id, req, ct));

    [HttpGet("content")]
    public async Task<IActionResult> GetAllContentBlocks(CancellationToken ct) =>
        Ok(await _showroomService.GetAllContentBlocksAsync(ct));

    [HttpPut("content/{key}")]
    public async Task<IActionResult> UpsertContentBlock(string key, [FromBody] SiteContentBlock input, CancellationToken ct) =>
        Ok(await _showroomService.UpsertContentBlockAsync(key, input, ct));

    [HttpGet("catalogs")]
    public async Task<IActionResult> GetCatalogs(CancellationToken ct) =>
        Ok(await _catalogService.GetAllAsync(activeOnly: false, ct));

    [HttpPost("catalogs")]
    public async Task<IActionResult> CreateCatalog([FromBody] CreateCatalogRequest doc, CancellationToken ct) =>
        Ok(await _catalogService.CreateAsync(doc, ct));

    [HttpPut("catalogs/{id:int}")]
    public async Task<IActionResult> UpdateCatalog(int id, [FromBody] UpdateCatalogRequest input, CancellationToken ct) =>
        Ok(await _catalogService.UpdateAsync(id, input, ct));

    [HttpDelete("catalogs/{id:int}")]
    public async Task<IActionResult> DeleteCatalog(int id, CancellationToken ct)
    {
        await _catalogService.DeleteAsync(id, ct);
        return Ok(new { message = "Catalog deleted." });
    }

    // ==================== INQUIRIES & CONTACT MANAGEMENT ====================

    [HttpGet("inquiries/products")]
    public async Task<IActionResult> GetProductInquiries([FromQuery] string? status, CancellationToken ct) =>
        Ok(await _inquiryService.GetProductInquiriesAsync(status, ct));

    [HttpPatch("inquiries/products/{id:int}/status")]
    public async Task<IActionResult> UpdateProductInquiryStatus(int id, [FromBody] UpdateStatusRequest req, CancellationToken ct) =>
        Ok(await _inquiryService.UpdateProductInquiryStatusAsync(id, req, ct));

    [HttpGet("inquiries/contacts")]
    public async Task<IActionResult> GetContactRequests([FromQuery] string? status, CancellationToken ct) =>
        Ok(await _inquiryService.GetContactRequestsAsync(status, ct));

    [HttpPatch("inquiries/contacts/{id:int}/status")]
    public async Task<IActionResult> UpdateContactStatus(int id, [FromBody] UpdateStatusRequest req, CancellationToken ct) =>
        Ok(await _inquiryService.UpdateContactStatusAsync(id, req, ct));

    // ==================== SECURITY AUDIT & EMAIL OUTBOX ====================

    [HttpGet("audit-logs")]
    public async Task<IActionResult> GetAuditLogs(CancellationToken ct) =>
        Ok(await _showroomService.GetAuditLogsAsync(ct));

    [HttpGet("email-outbox")]
    public async Task<IActionResult> GetEmailOutbox(CancellationToken ct) =>
        Ok(await _showroomService.GetEmailOutboxAsync(ct));
}
