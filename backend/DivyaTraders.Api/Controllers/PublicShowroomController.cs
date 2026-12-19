using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Application.DTOs.Responses.Category;
using DivyaTraders.Application.DTOs.Responses.PacardService;
using DivyaTraders.Application.DTOs.Responses.Product;
using DivyaTraders.Application.DTOs.Responses.Surface;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api")]
public class PublicShowroomController : ControllerBase
{
    private readonly IShowroomService _showroomService;
    private readonly ICategoryService _categoryService;
    private readonly IProductService _productService;
    private readonly IPacardServiceManager _pacardService;
    private readonly ICatalogService _catalogService;
    private readonly IWebHostEnvironment _env;

    public PublicShowroomController(
        IShowroomService showroomService,
        ICategoryService categoryService,
        IProductService productService,
        IPacardServiceManager pacardService,
        ICatalogService catalogService,
        IWebHostEnvironment env)
    {
        _showroomService = showroomService;
        _categoryService = categoryService;
        _productService = productService;
        _pacardService = pacardService;
        _catalogService = catalogService;
        _env = env;
    }

    [HttpGet("showroom/home")]
    public async Task<IActionResult> GetHomeData(CancellationToken ct) =>
        Ok(await _showroomService.GetHomeDataAsync(ct));

    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<CategoryResponse>>> GetCategories(CancellationToken ct) =>
        Ok(await _categoryService.GetAllAsync(activeOnly: true, ct));

    [HttpGet("categories/{slug}")]
    public async Task<IActionResult> GetCategoryBySlug(string slug, CancellationToken ct) =>
        Ok(await _categoryService.GetBySlugAsync(slug, ct));

    [HttpGet("products")]
    public async Task<ActionResult<IEnumerable<ProductResponse>>> GetProducts(
        [FromQuery] string? categorySlug,
        [FromQuery] string? surface,
        [FromQuery] bool? featured,
        [FromQuery] string? q,
        CancellationToken ct) =>
        Ok(await _productService.GetShowroomProductsAsync(categorySlug, surface, featured, q, ct));

    [HttpGet("products/{slug}")]
    public async Task<IActionResult> GetProductBySlug(string slug, CancellationToken ct) =>
        Ok(await _productService.GetBySlugAsync(slug, ct));

    [HttpGet("surfaces")]
    public async Task<ActionResult<IEnumerable<SurfaceApplicationResponse>>> GetSurfaces(CancellationToken ct) =>
        Ok(await _showroomService.GetSurfacesAsync(activeOnly: true, ct));

    [HttpGet("surfaces/{slug}")]
    public async Task<IActionResult> GetSurfaceBySlug(string slug, CancellationToken ct) =>
        Ok(await _showroomService.GetSurfaceBySlugAsync(slug, ct));

    [HttpGet("services")]
    public async Task<ActionResult<IEnumerable<PacardServiceResponse>>> GetPacardServices(CancellationToken ct) =>
        Ok(await _pacardService.GetAllAsync(activeOnly: true, ct));

    [HttpGet("services/{slug}")]
    public async Task<ActionResult<PacardServiceResponse>> GetPacardServiceBySlug(string slug, CancellationToken ct) =>
        Ok(await _pacardService.GetBySlugAsync(slug, ct));

    [HttpGet("search")]
    public async Task<IActionResult> UnifiedSearch([FromQuery] string? q, CancellationToken ct) =>
        Ok(await _showroomService.UnifiedSearchAsync(q, ct));

    [HttpGet("features")]
    public async Task<IActionResult> GetFeatures(CancellationToken ct) =>
        Ok(await _showroomService.GetFeaturesAsync(activeOnly: true, ct));

    [HttpGet("achievements")]
    public async Task<IActionResult> GetAchievements(CancellationToken ct) =>
        Ok(await _showroomService.GetAchievementsAsync(activeOnly: true, ct));

    [HttpGet("content/{key}")]
    public async Task<IActionResult> GetContentBlock(string key, CancellationToken ct) =>
        Ok(await _showroomService.GetContentBlockByKeyAsync(key, ct));

    [HttpGet("catalogs")]
    public async Task<IActionResult> GetCatalogs(CancellationToken ct) =>
        Ok(await _catalogService.GetAllAsync(activeOnly: true, ct));

    [HttpGet("catalogs/{id:int}/download")]
    public async Task<IActionResult> DownloadCatalog(int id, CancellationToken ct)
    {
        var webRootDir = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        var frontendPublicDir = Path.GetFullPath(Path.Combine(_env.ContentRootPath, "..", "..", "frontend", "public"));
        var (bytes, fileName) = await _catalogService.DownloadCatalogAsync(id, webRootDir, frontendPublicDir, ct);
        return File(bytes, "application/pdf", fileName);
    }
}
