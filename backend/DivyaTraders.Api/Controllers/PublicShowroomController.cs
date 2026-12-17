using DivyaTraders.Api.Data;
using DivyaTraders.Api.DTOs;
using DivyaTraders.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api")]
public class PublicShowroomController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;

    public PublicShowroomController(AppDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    [HttpGet("showroom/home")]
    public async Task<IActionResult> GetHomeData()
    {
        var banners = await _db.HeroBanners
            .AsNoTracking()
            .Where(b => b.IsActive)
            .OrderBy(b => b.DisplayOrder)
            .ToListAsync();

        var intro = await _db.SiteContentBlocks
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.ContentKey == "company-intro");

        var achievements = await _db.AchievementStats
            .AsNoTracking()
            .Where(a => a.IsActive)
            .OrderBy(a => a.DisplayOrder)
            .ToListAsync();

        var features = await _db.TileFeatures
            .AsNoTracking()
            .Where(f => f.IsActive)
            .OrderBy(f => f.DisplayOrder)
            .ToListAsync();

        var surfaces = await _db.SurfaceApplications
            .AsNoTracking()
            .Where(s => s.IsActive)
            .OrderBy(s => s.DisplayOrder)
            .ToListAsync();

        var categories = await _db.Categories
            .AsNoTracking()
            .Where(c => c.IsActive && c.IsFeatured)
            .OrderBy(c => c.DisplayOrder)
            .ToListAsync();

        var productCounts = await _db.Products
            .AsNoTracking()
            .Where(p => p.IsActive)
            .GroupBy(p => p.CategoryId)
            .Select(g => new { CategoryId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.CategoryId, x => x.Count);

        var featuredProducts = await _db.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Where(p => p.IsActive && p.IsFeatured && p.Category != null && p.Category.IsActive)
            .OrderBy(p => p.Id)
            .Take(8)
            .ToListAsync();

        return Ok(new
        {
            banners,
            companyIntro = intro,
            achievements,
            features,
            surfaces = surfaces.Select(ShowroomMapper.ToDto),
            featuredCategories = categories.Select(c => ShowroomMapper.ToDto(c, productCounts.GetValueOrDefault(c.Id, 0))),
            featuredProducts = featuredProducts.Select(ShowroomMapper.ToDto)
        });
    }

    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<CategoryDto>>> GetCategories()
    {
        var categories = await _db.Categories
            .Where(c => c.IsActive)
            .OrderBy(c => c.DisplayOrder)
            .ThenBy(c => c.Name)
            .ToListAsync();

        var counts = await _db.Products
            .Where(p => p.IsActive)
            .GroupBy(p => p.CategoryId)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count);

        return Ok(categories.Select(c => ShowroomMapper.ToDto(c, counts.GetValueOrDefault(c.Id, 0))));
    }

    [HttpGet("categories/{slug}")]
    public async Task<IActionResult> GetCategoryBySlug(string slug)
    {
        var category = await _db.Categories
            .FirstOrDefaultAsync(c => c.Slug == slug && c.IsActive);

        if (category == null) return NotFound(new { message = "Collection not found." });

        var products = await _db.Products
            .Include(p => p.Category)
            .Where(p => p.CategoryId == category.Id && p.IsActive)
            .OrderBy(p => p.Id)
            .ToListAsync();

        return Ok(new
        {
            category = ShowroomMapper.ToDto(category, products.Count),
            products = products.Select(ShowroomMapper.ToDto)
        });
    }

    [HttpGet("products")]
    public async Task<ActionResult<IEnumerable<ProductDto>>> GetProducts(
        [FromQuery] string? categorySlug,
        [FromQuery] string? surface,
        [FromQuery] bool? featured,
        [FromQuery] string? q)
    {
        var query = _db.Products
            .Include(p => p.Category)
            .Where(p => p.IsActive && p.Category != null && p.Category.IsActive);

        if (!string.IsNullOrWhiteSpace(categorySlug))
        {
            query = query.Where(p => p.Category!.Slug == categorySlug);
        }

        if (featured == true)
        {
            query = query.Where(p => p.IsFeatured);
        }

        var items = await query.OrderBy(p => p.Id).ToListAsync();

        if (!string.IsNullOrWhiteSpace(surface))
        {
            items = items
                .Where(p => ShowroomMapper.ParseList(p.ApplicationsJson)
                    .Any(a => a.Equals(surface, StringComparison.OrdinalIgnoreCase)))
                .ToList();
        }

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();
            items = items
                .Where(p => p.Name.Contains(term, StringComparison.OrdinalIgnoreCase)
                            || p.ProductCode.Contains(term, StringComparison.OrdinalIgnoreCase)
                            || p.ShortDescription.Contains(term, StringComparison.OrdinalIgnoreCase)
                            || (p.Category?.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ?? false))
                .ToList();
        }

        return Ok(items.Select(ShowroomMapper.ToDto));
    }

    [HttpGet("products/{slug}")]
    public async Task<IActionResult> GetProductBySlug(string slug)
    {
        var product = await _db.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Slug == slug && p.IsActive && p.Category != null && p.Category.IsActive);

        if (product == null) return NotFound(new { message = "Tile product not found." });

        // Sibling tiles in the same category for the "Change Tile" quick-switcher (capped for fast navigation)
        var relatedInCategory = await _db.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Where(p => p.CategoryId == product.CategoryId && p.IsActive)
            .OrderByDescending(p => p.Id == product.Id)
            .ThenBy(p => p.Id)
            .Take(24)
            .ToListAsync();

        // Diverse tiles across active showroom categories for the 360° room switcher
        var allShowroom360Tiles = await _db.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Where(p => p.IsActive && p.Show360View && p.Category != null && p.Category.IsActive)
            .OrderByDescending(p => p.IsFeatured)
            .ThenBy(p => p.Id)
            .Take(24)
            .ToListAsync();

        return Ok(new
        {
            product = ShowroomMapper.ToDto(product),
            categoryTiles = relatedInCategory.Select(ShowroomMapper.ToDto),
            visualizerTiles = allShowroom360Tiles.Select(ShowroomMapper.ToDto)
        });
    }

    [HttpGet("surfaces")]
    public async Task<ActionResult<IEnumerable<SurfaceApplicationDto>>> GetSurfaces()
    {
        var surfaces = await _db.SurfaceApplications
            .Where(s => s.IsActive)
            .OrderBy(s => s.DisplayOrder)
            .ToListAsync();
        return Ok(surfaces.Select(ShowroomMapper.ToDto));
    }

    [HttpGet("surfaces/{slug}")]
    public async Task<IActionResult> GetSurfaceBySlug(string slug)
    {
        var surface = await _db.SurfaceApplications
            .FirstOrDefaultAsync(s => s.Slug == slug && s.IsActive);

        if (surface == null) return NotFound(new { message = "Surface application not found." });

        var allActiveProducts = await _db.Products
            .Include(p => p.Category)
            .Where(p => p.IsActive && p.Category != null && p.Category.IsActive)
            .OrderBy(p => p.Id)
            .ToListAsync();

        var matchingProducts = allActiveProducts
            .Where(p => ShowroomMapper.ParseList(p.ApplicationsJson)
                .Any(a => a.Equals(surface.Name, StringComparison.OrdinalIgnoreCase)))
            .ToList();

        var relatedCategories = matchingProducts
            .Where(p => p.Category != null)
            .Select(p => p.Category!)
            .DistinctBy(c => c.Id)
            .Select(c => ShowroomMapper.ToDto(c, matchingProducts.Count(p => p.CategoryId == c.Id)))
            .ToList();

        return Ok(new
        {
            surface = ShowroomMapper.ToDto(surface),
            products = matchingProducts.Select(ShowroomMapper.ToDto),
            relatedCategories
        });
    }

    [HttpGet("services")]
    public async Task<ActionResult<IEnumerable<PacardServiceDto>>> GetPacardServices()
    {
        var services = await _db.PacardServices
            .Where(s => s.IsActive)
            .OrderBy(s => s.DisplayOrder)
            .ToListAsync();
        return Ok(services.Select(ShowroomMapper.ToDto));
    }

    [HttpGet("services/{slug}")]
    public async Task<ActionResult<PacardServiceDto>> GetPacardServiceBySlug(string slug)
    {
        var service = await _db.PacardServices
            .FirstOrDefaultAsync(s => s.Slug == slug && s.IsActive);
        if (service == null) return NotFound(new { message = "PACARD Service not found." });
        return Ok(ShowroomMapper.ToDto(service));
    }

    /// <summary>
    /// Unified Search endpoint across active Products and active PACARD Services, labeled by type.
    /// </summary>
    [HttpGet("search")]
    public async Task<IActionResult> UnifiedSearch([FromQuery] string? q)
    {
        if (string.IsNullOrWhiteSpace(q))
        {
            return Ok(new { query = "", total = 0, results = Array.Empty<SearchResultItemDto>() });
        }

        var term = q.Trim();

        var products = await _db.Products
            .Include(p => p.Category)
            .Where(p => p.IsActive && p.Category != null && p.Category.IsActive)
            .ToListAsync();

        var matchedProducts = products
            .Where(p => p.Name.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || p.ProductCode.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || p.ShortDescription.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || p.Dimensions.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || p.Category!.Name.Contains(term, StringComparison.OrdinalIgnoreCase))
            .Select(p => new SearchResultItemDto(
                ItemType: "Product",
                Id: p.Id,
                Title: p.Name,
                Subtitle: p.ShortDescription,
                Code: p.ProductCode,
                Slug: p.Slug,
                ImageUrl: p.PrimaryImageUrl,
                CategoryOrType: p.Category!.Name,
                TargetUrl: $"/products/{p.Slug}"
            ));

        var services = await _db.PacardServices
            .Where(s => s.IsActive)
            .OrderBy(s => s.DisplayOrder)
            .ToListAsync();

        var matchedServices = services
            .Where(s => s.Title.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || s.ServiceCode.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || s.ServiceType.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || s.Summary.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || s.Description.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || term.Contains("pacard", StringComparison.OrdinalIgnoreCase))
            .Select(s => new SearchResultItemDto(
                ItemType: "PACARD Service",
                Id: s.Id,
                Title: s.Title,
                Subtitle: s.Summary,
                Code: s.ServiceCode,
                Slug: s.Slug,
                ImageUrl: s.ImageUrl,
                CategoryOrType: s.ServiceType,
                TargetUrl: $"/services#{s.Slug}"
            ));

        var combined = matchedProducts.Concat(matchedServices).ToList();
        return Ok(new { query = term, total = combined.Count, results = combined });
    }

    [HttpGet("features")]
    public async Task<IActionResult> GetFeatures()
    {
        var features = await _db.TileFeatures
            .Where(f => f.IsActive)
            .OrderBy(f => f.DisplayOrder)
            .ToListAsync();
        return Ok(features);
    }

    [HttpGet("achievements")]
    public async Task<IActionResult> GetAchievements()
    {
        var stats = await _db.AchievementStats
            .Where(a => a.IsActive)
            .OrderBy(a => a.DisplayOrder)
            .ToListAsync();
        return Ok(stats);
    }

    [HttpGet("content/{key}")]
    public async Task<IActionResult> GetContentBlock(string key)
    {
        var block = await _db.SiteContentBlocks.FirstOrDefaultAsync(b => b.ContentKey == key);
        if (block == null) return NotFound(new { message = "Content section not found." });
        return Ok(block);
    }

    [HttpGet("catalogs")]
    public async Task<IActionResult> GetCatalogs()
    {
        var catalogs = await _db.CatalogDocuments
            .Where(c => c.IsActive)
            .OrderBy(c => c.DisplayOrder)
            .ToListAsync();
        return Ok(catalogs);
    }

    [HttpGet("catalogs/{id:int}/download")]
    public async Task<IActionResult> DownloadCatalog(int id)
    {
        var doc = await _db.CatalogDocuments.FirstOrDefaultAsync(c => c.Id == id && c.IsActive);
        if (doc == null) return NotFound(new { message = "Catalog not found." });

        // If an admin uploaded a real PDF file to wwwroot/uploads, serve it directly
        if (!string.IsNullOrWhiteSpace(doc.FileUrl) && doc.FileUrl.StartsWith("/uploads/", StringComparison.OrdinalIgnoreCase))
        {
            var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
            var safePath = Path.GetFullPath(Path.Combine(webRoot, doc.FileUrl.TrimStart('/').Replace('/', Path.DirectorySeparatorChar)));
            if (safePath.StartsWith(Path.GetFullPath(webRoot)) && System.IO.File.Exists(safePath))
            {
                var bytes = await System.IO.File.ReadAllBytesAsync(safePath);
                return File(bytes, "application/pdf", $"{ShowroomMapper.Slugify(doc.Title)}.pdf");
            }
        }

        // Otherwise generate a full visual PDF 1.4 catalog with embedded tile imagery & specs
        var webRootDir = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        var frontendPublicDir = Path.GetFullPath(Path.Combine(_env.ContentRootPath, "..", "..", "frontend", "public"));
        var categories = await _db.Categories.AsNoTracking().Where(c => c.IsActive).OrderBy(c => c.DisplayOrder).ToListAsync();
        var products = await _db.Products.AsNoTracking().Include(p => p.Category).Where(p => p.IsActive).OrderBy(p => p.Id).ToListAsync();
        var services = await _db.PacardServices.AsNoTracking().Where(s => s.IsActive).OrderBy(s => s.DisplayOrder).ToListAsync();
        var pdfBytes = PdfCatalogGenerator.BuildCatalogPdf(doc, categories, products, webRootDir, frontendPublicDir, services);
        return File(pdfBytes, "application/pdf", $"{ShowroomMapper.Slugify(doc.Title)}.pdf");
    }
}
