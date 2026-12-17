using DivyaTraders.Api.Data;
using DivyaTraders.Api.DTOs;
using DivyaTraders.Api.Models;
using DivyaTraders.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Authorize(Roles = "ShowroomAdmin")]
[Route("api/admin")]
public class AdminManagementController : ControllerBase
{
    private static readonly string[] AllowedInquiryStatuses = ["New", "In Progress", "Completed"];
    private static readonly string[] AllowedContactStatuses = ["New", "In Progress", "Resolved", "Completed"];
    private static readonly HashSet<string> AllowedUploadExtensions = new(StringComparer.OrdinalIgnoreCase)
        { ".jpg", ".jpeg", ".png", ".webp", ".pdf" };

    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;

    public AdminManagementController(AppDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    // ==================== DASHBOARD ====================

    [HttpGet("dashboard")]
    public async Task<ActionResult<DashboardStatsDto>> GetDashboard()
    {
        var totalProducts = await _db.Products.CountAsync();
        var activeProducts = await _db.Products.CountAsync(p => p.IsActive);
        var totalCategories = await _db.Categories.CountAsync();
        var activeCategories = await _db.Categories.CountAsync(c => c.IsActive);

        var inquiries = await _db.ProductInquiries.ToListAsync();
        var contacts = await _db.ContactRequests.ToListAsync();

        var sixMonthsAgo = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1, 0, 0, 0, DateTimeKind.Utc).AddMonths(-5);
        var monthly = Enumerable.Range(0, 6).Select(i =>
        {
            var dt = sixMonthsAgo.AddMonths(i);
            var label = dt.ToString("MMM yyyy");
            var piCount = inquiries.Count(x => x.CreatedAtUtc.Year == dt.Year && x.CreatedAtUtc.Month == dt.Month);
            var crCount = contacts.Count(x => x.CreatedAtUtc.Year == dt.Year && x.CreatedAtUtc.Month == dt.Month);
            return new MonthlyStatPoint(label, piCount, crCount);
        }).ToList();

        var productLookup = await _db.Products
            .IgnoreQueryFilters()
            .Include(p => p.Category)
            .ToDictionaryAsync(p => p.Id);

        var byProduct = inquiries
            .GroupBy(i => i.ProductId)
            .Select(g =>
            {
                productLookup.TryGetValue(g.Key, out var prod);
                var name = prod?.Name ?? g.First().ProductNameSnapshot;
                var code = prod?.ProductCode ?? g.First().ProductCodeSnapshot;
                return new ProductChartPoint(name, code, g.Count());
            })
            .OrderByDescending(x => x.Count)
            .Take(8)
            .ToList();

        var topProducts = inquiries
            .GroupBy(i => i.ProductId)
            .Select(g =>
            {
                productLookup.TryGetValue(g.Key, out var prod);
                return new TopProductPoint(
                    g.Key,
                    prod?.Name ?? g.First().ProductNameSnapshot,
                    prod?.ProductCode ?? g.First().ProductCodeSnapshot,
                    prod?.Category?.Name ?? "Collection",
                    g.Count(),
                    g.Count(x => x.InquiryType.Contains("Sample", StringComparison.OrdinalIgnoreCase))
                );
            })
            .OrderByDescending(x => x.InquiryCount)
            .Take(5)
            .ToList();

        return Ok(new DashboardStatsDto(
            totalProducts,
            activeProducts,
            totalCategories,
            activeCategories,
            inquiries.Count,
            inquiries.Count(i => i.Status == "New"),
            contacts.Count,
            contacts.Count(c => c.Status == "New"),
            monthly,
            byProduct,
            topProducts
        ));
    }

    // ==================== FILE UPLOADS ====================

    [HttpPost("uploads")]
    [RequestSizeLimit(15 * 1024 * 1024)]
    public async Task<IActionResult> UploadAsset(IFormFile file, [FromQuery] string folder = "products")
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "No file was uploaded." });

        var ext = Path.GetExtension(file.FileName);
        if (!AllowedUploadExtensions.Contains(ext))
            return BadRequest(new { message = "Only JPG, PNG, WEBP images and PDF documents are permitted." });

        var safeFolder = ShowroomMapper.Slugify(folder);
        if (string.IsNullOrWhiteSpace(safeFolder)) safeFolder = "general";

        var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        var targetDir = Path.Combine(webRoot, "uploads", safeFolder);
        Directory.CreateDirectory(targetDir);

        var fileName = $"{DateTime.UtcNow:yyyyMMddHHmmss}-{Guid.NewGuid():N[..8]}{ext.ToLowerInvariant()}";
        var fullPath = Path.Combine(targetDir, fileName);

        await using (var stream = System.IO.File.Create(fullPath))
        {
            await file.CopyToAsync(stream);
        }

        return Ok(new { url = $"/uploads/{safeFolder}/{fileName}", fileName });
    }

    // ==================== CATEGORIES CRUD ====================

    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<CategoryDto>>> GetAllCategories()
    {
        var categories = await _db.Categories.OrderBy(c => c.DisplayOrder).ThenBy(c => c.Name).ToListAsync();
        var counts = await _db.Products
            .GroupBy(p => p.CategoryId)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count);

        return Ok(categories.Select(c => ShowroomMapper.ToDto(c, counts.GetValueOrDefault(c.Id, 0))));
    }

    [HttpPost("categories")]
    public async Task<ActionResult<CategoryDto>> CreateCategory([FromBody] CategoryUpsertRequest req)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var slug = string.IsNullOrWhiteSpace(req.Slug) ? ShowroomMapper.Slugify(req.Name) : ShowroomMapper.Slugify(req.Slug);
        if (await _db.Categories.AnyAsync(c => c.Slug == slug))
            return Conflict(new { message = $"A category with slug '{slug}' already exists." });

        var entity = new Category
        {
            Name = req.Name.Trim(),
            Slug = slug,
            Description = req.Description.Trim(),
            ImageUrl = req.ImageUrl.Trim(),
            IsActive = req.IsActive,
            IsFeatured = req.IsFeatured,
            DisplayOrder = req.DisplayOrder,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };
        _db.Categories.Add(entity);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetAllCategories), new { id = entity.Id }, ShowroomMapper.ToDto(entity, 0));
    }

    [HttpPut("categories/{id:int}")]
    public async Task<ActionResult<CategoryDto>> UpdateCategory(int id, [FromBody] CategoryUpsertRequest req)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var entity = await _db.Categories.FindAsync(id);
        if (entity == null) return NotFound(new { message = "Category not found." });

        var slug = string.IsNullOrWhiteSpace(req.Slug) ? ShowroomMapper.Slugify(req.Name) : ShowroomMapper.Slugify(req.Slug);
        if (await _db.Categories.AnyAsync(c => c.Slug == slug && c.Id != id))
            return Conflict(new { message = $"Another category already uses slug '{slug}'." });

        entity.Name = req.Name.Trim();
        entity.Slug = slug;
        entity.Description = req.Description.Trim();
        entity.ImageUrl = req.ImageUrl.Trim();
        entity.IsActive = req.IsActive;
        entity.IsFeatured = req.IsFeatured;
        entity.DisplayOrder = req.DisplayOrder;
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        var count = await _db.Products.CountAsync(p => p.CategoryId == id);
        return Ok(ShowroomMapper.ToDto(entity, count));
    }

    [HttpDelete("categories/{id:int}")]
    public async Task<IActionResult> DeleteCategory(int id)
    {
        var entity = await _db.Categories.FindAsync(id);
        if (entity == null) return NotFound(new { message = "Category not found." });

        // Enforce business rule: cannot delete category if products exist in it (active or archived)
        var activeCount = await _db.Products.CountAsync(p => p.CategoryId == id);
        var anyCount = await _db.Products.IgnoreQueryFilters().CountAsync(p => p.CategoryId == id);
        if (activeCount > 0 || anyCount > 0)
        {
            return Conflict(new
            {
                message = $"Cannot delete '{entity.Name}' because {Math.Max(activeCount, anyCount)} product(s) are assigned to it. Reassign products or deactivate the category instead."
            });
        }

        _db.Categories.Remove(entity);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Category deleted." });
    }

    // ==================== PRODUCTS CRUD + SOFT DELETE ====================

    [HttpGet("products")]
    public async Task<ActionResult<IEnumerable<ProductDto>>> GetAllProducts([FromQuery] int? categoryId)
    {
        var query = _db.Products.Include(p => p.Category).AsQueryable();
        if (categoryId.HasValue) query = query.Where(p => p.CategoryId == categoryId.Value);
        var items = await query.OrderByDescending(p => p.UpdatedAtUtc).ToListAsync();
        return Ok(items.Select(ShowroomMapper.ToDto));
    }

    [HttpPost("products")]
    public async Task<ActionResult<ProductDto>> CreateProduct([FromBody] ProductUpsertRequest req)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var category = await _db.Categories.FindAsync(req.CategoryId);
        if (category == null) return BadRequest(new { message = "Invalid category selected." });

        var slug = string.IsNullOrWhiteSpace(req.Slug) ? ShowroomMapper.Slugify(req.Name) : ShowroomMapper.Slugify(req.Slug);
        if (await _db.Products.IgnoreQueryFilters().AnyAsync(p => p.Slug == slug))
            slug = $"{slug}-{Random.Shared.Next(100, 999)}";

        var code = req.ProductCode.Trim().ToUpperInvariant();
        if (await _db.Products.IgnoreQueryFilters().AnyAsync(p => p.ProductCode == code))
            return Conflict(new { message = $"Product code '{code}' already exists." });

        var product = new Product
        {
            CategoryId = req.CategoryId,
            Name = req.Name.Trim(),
            Slug = slug,
            ProductCode = code,
            ShortDescription = req.ShortDescription.Trim(),
            Description = req.Description.Trim(),
            PrimaryImageUrl = req.PrimaryImageUrl.Trim(),
            GalleryImagesJson = ShowroomMapper.Serialize(req.GalleryImages ?? new List<string>()),
            Dimensions = req.Dimensions.Trim(),
            Thickness = req.Thickness.Trim(),
            CartonCoverage = req.CartonCoverage.Trim(),
            ColorsJson = ShowroomMapper.Serialize(req.Colors ?? new List<string>()),
            FinishesJson = ShowroomMapper.Serialize(req.Finishes ?? new List<string>()),
            SpecificationsJson = ShowroomMapper.Serialize(req.Specifications ?? new Dictionary<string, string>()),
            FeaturesJson = ShowroomMapper.Serialize(req.Features ?? new List<string>()),
            ApplicationsJson = ShowroomMapper.Serialize(req.Applications ?? new List<string>()),
            Show360View = req.Show360View,
            DefaultScene360 = string.IsNullOrWhiteSpace(req.DefaultScene360) ? "living-room" : req.DefaultScene360.Trim(),
            IsActive = req.IsActive,
            IsFeatured = req.IsFeatured,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };

        _db.Products.Add(product);
        await _db.SaveChangesAsync();
        await _db.Entry(product).Reference(p => p.Category).LoadAsync();
        return CreatedAtAction(nameof(GetAllProducts), new { id = product.Id }, ShowroomMapper.ToDto(product));
    }

    [HttpPut("products/{id:int}")]
    public async Task<ActionResult<ProductDto>> UpdateProduct(int id, [FromBody] ProductUpsertRequest req)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var product = await _db.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);
        if (product == null) return NotFound(new { message = "Product not found." });

        var category = await _db.Categories.FindAsync(req.CategoryId);
        if (category == null) return BadRequest(new { message = "Invalid category selected." });

        var slug = string.IsNullOrWhiteSpace(req.Slug) ? ShowroomMapper.Slugify(req.Name) : ShowroomMapper.Slugify(req.Slug);
        if (await _db.Products.IgnoreQueryFilters().AnyAsync(p => p.Slug == slug && p.Id != id))
            return Conflict(new { message = $"Slug '{slug}' is already in use." });

        var code = req.ProductCode.Trim().ToUpperInvariant();
        if (await _db.Products.IgnoreQueryFilters().AnyAsync(p => p.ProductCode == code && p.Id != id))
            return Conflict(new { message = $"Product code '{code}' is already in use." });

        product.CategoryId = req.CategoryId;
        product.Name = req.Name.Trim();
        product.Slug = slug;
        product.ProductCode = code;
        product.ShortDescription = req.ShortDescription.Trim();
        product.Description = req.Description.Trim();
        product.PrimaryImageUrl = req.PrimaryImageUrl.Trim();
        product.GalleryImagesJson = ShowroomMapper.Serialize(req.GalleryImages ?? new List<string>());
        product.Dimensions = req.Dimensions.Trim();
        product.Thickness = req.Thickness.Trim();
        product.CartonCoverage = req.CartonCoverage.Trim();
        product.ColorsJson = ShowroomMapper.Serialize(req.Colors ?? new List<string>());
        product.FinishesJson = ShowroomMapper.Serialize(req.Finishes ?? new List<string>());
        product.SpecificationsJson = ShowroomMapper.Serialize(req.Specifications ?? new Dictionary<string, string>());
        product.FeaturesJson = ShowroomMapper.Serialize(req.Features ?? new List<string>());
        product.ApplicationsJson = ShowroomMapper.Serialize(req.Applications ?? new List<string>());
        product.Show360View = req.Show360View;
        product.DefaultScene360 = string.IsNullOrWhiteSpace(req.DefaultScene360) ? "living-room" : req.DefaultScene360.Trim();
        product.IsActive = req.IsActive;
        product.IsFeatured = req.IsFeatured;
        product.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        await _db.Entry(product).Reference(p => p.Category).LoadAsync();
        return Ok(ShowroomMapper.ToDto(product));
    }

    [HttpPatch("products/{id:int}/visibility")]
    public async Task<IActionResult> ToggleProductVisibility(int id, [FromBody] Dictionary<string, bool> payload)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return NotFound(new { message = "Product not found." });

        if (payload.TryGetValue("isActive", out var isActive)) product.IsActive = isActive;
        if (payload.TryGetValue("show360View", out var show360)) product.Show360View = show360;
        if (payload.TryGetValue("isFeatured", out var isFeatured)) product.IsFeatured = isFeatured;
        product.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(new { product.Id, product.IsActive, product.Show360View, product.IsFeatured });
    }

    [HttpDelete("products/{id:int}")]
    public async Task<IActionResult> SoftDeleteProduct(int id)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return NotFound(new { message = "Product not found." });

        product.IsDeleted = true;
        product.IsActive = false;
        product.DeletedAtUtc = DateTime.UtcNow;
        product.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(new { message = $"Product '{product.Name}' soft-deleted." });
    }

    // ==================== PACARD SERVICES CRUD ====================

    [HttpGet("services")]
    public async Task<ActionResult<IEnumerable<PacardServiceDto>>> GetAllServices()
    {
        var items = await _db.PacardServices.OrderBy(s => s.DisplayOrder).ToListAsync();
        return Ok(items.Select(ShowroomMapper.ToDto));
    }

    [HttpPost("services")]
    public async Task<ActionResult<PacardServiceDto>> CreateService([FromBody] PacardServiceUpsertRequest req)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);
        var slug = string.IsNullOrWhiteSpace(req.Slug) ? ShowroomMapper.Slugify(req.Title) : ShowroomMapper.Slugify(req.Slug);
        var entity = new PacardService
        {
            Title = req.Title.Trim(),
            Slug = slug,
            ServiceCode = req.ServiceCode.Trim().ToUpperInvariant(),
            ServiceType = req.ServiceType.Trim(),
            Summary = req.Summary.Trim(),
            Description = req.Description.Trim(),
            DeliverablesJson = ShowroomMapper.Serialize(req.Deliverables ?? new List<string>()),
            ImageUrl = req.ImageUrl.Trim(),
            IsActive = req.IsActive,
            DisplayOrder = req.DisplayOrder,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };
        _db.PacardServices.Add(entity);
        await _db.SaveChangesAsync();
        return Ok(ShowroomMapper.ToDto(entity));
    }

    [HttpPut("services/{id:int}")]
    public async Task<ActionResult<PacardServiceDto>> UpdateService(int id, [FromBody] PacardServiceUpsertRequest req)
    {
        var entity = await _db.PacardServices.FindAsync(id);
        if (entity == null) return NotFound();
        entity.Title = req.Title.Trim();
        entity.Slug = string.IsNullOrWhiteSpace(req.Slug) ? ShowroomMapper.Slugify(req.Title) : ShowroomMapper.Slugify(req.Slug);
        entity.ServiceCode = req.ServiceCode.Trim().ToUpperInvariant();
        entity.ServiceType = req.ServiceType.Trim();
        entity.Summary = req.Summary.Trim();
        entity.Description = req.Description.Trim();
        entity.DeliverablesJson = ShowroomMapper.Serialize(req.Deliverables ?? new List<string>());
        entity.ImageUrl = req.ImageUrl.Trim();
        entity.IsActive = req.IsActive;
        entity.DisplayOrder = req.DisplayOrder;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(ShowroomMapper.ToDto(entity));
    }

    [HttpDelete("services/{id:int}")]
    public async Task<IActionResult> DeleteService(int id)
    {
        var entity = await _db.PacardServices.FindAsync(id);
        if (entity == null) return NotFound();
        _db.PacardServices.Remove(entity);
        await _db.SaveChangesAsync();
        return Ok(new { message = "PACARD service deleted." });
    }

    // ==================== CMS MANAGEMENT (BANNERS, ACHIEVEMENTS, FEATURES, SURFACES, CONTENT, CATALOGS) ====================

    [HttpGet("banners")]
    public async Task<IActionResult> GetBanners() => Ok(await _db.HeroBanners.OrderBy(b => b.DisplayOrder).ToListAsync());

    [HttpPost("banners")]
    public async Task<IActionResult> CreateBanner([FromBody] HeroBanner banner)
    {
        _db.HeroBanners.Add(banner);
        await _db.SaveChangesAsync();
        return Ok(banner);
    }

    [HttpPut("banners/{id:int}")]
    public async Task<IActionResult> UpdateBanner(int id, [FromBody] HeroBanner input)
    {
        var b = await _db.HeroBanners.FindAsync(id);
        if (b == null) return NotFound();
        b.Title = input.Title; b.Subtitle = input.Subtitle; b.Description = input.Description;
        b.ImageUrl = input.ImageUrl; b.PrimaryCtaText = input.PrimaryCtaText; b.PrimaryCtaLink = input.PrimaryCtaLink;
        b.SecondaryCtaText = input.SecondaryCtaText; b.SecondaryCtaLink = input.SecondaryCtaLink;
        b.DisplayOrder = input.DisplayOrder; b.IsActive = input.IsActive;
        await _db.SaveChangesAsync();
        return Ok(b);
    }

    [HttpDelete("banners/{id:int}")]
    public async Task<IActionResult> DeleteBanner(int id)
    {
        var b = await _db.HeroBanners.FindAsync(id);
        if (b == null) return NotFound();
        _db.HeroBanners.Remove(b);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Banner removed." });
    }

    [HttpGet("achievements")]
    public async Task<IActionResult> GetAchievements() => Ok(await _db.AchievementStats.OrderBy(a => a.DisplayOrder).ToListAsync());

    [HttpPost("achievements")]
    public async Task<IActionResult> CreateAchievement([FromBody] AchievementStat stat)
    {
        _db.AchievementStats.Add(stat);
        await _db.SaveChangesAsync();
        return Ok(stat);
    }

    [HttpPut("achievements/{id:int}")]
    public async Task<IActionResult> UpdateAchievement(int id, [FromBody] AchievementStat input)
    {
        var s = await _db.AchievementStats.FindAsync(id);
        if (s == null) return NotFound();
        s.Label = input.Label; s.NumericValue = input.NumericValue; s.Suffix = input.Suffix;
        s.Description = input.Description; s.IconName = input.IconName;
        s.DisplayOrder = input.DisplayOrder; s.IsActive = input.IsActive;
        await _db.SaveChangesAsync();
        return Ok(s);
    }

    [HttpDelete("achievements/{id:int}")]
    public async Task<IActionResult> DeleteAchievement(int id)
    {
        var s = await _db.AchievementStats.FindAsync(id);
        if (s == null) return NotFound();
        _db.AchievementStats.Remove(s);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Achievement deleted." });
    }

    [HttpGet("features")]
    public async Task<IActionResult> GetFeatures() => Ok(await _db.TileFeatures.OrderBy(f => f.DisplayOrder).ToListAsync());

    [HttpPost("features")]
    public async Task<IActionResult> CreateFeature([FromBody] TileFeature feature)
    {
        _db.TileFeatures.Add(feature);
        await _db.SaveChangesAsync();
        return Ok(feature);
    }

    [HttpPut("features/{id:int}")]
    public async Task<IActionResult> UpdateFeature(int id, [FromBody] TileFeature input)
    {
        var f = await _db.TileFeatures.FindAsync(id);
        if (f == null) return NotFound();
        f.Title = input.Title; f.Description = input.Description; f.TechnicalNote = input.TechnicalNote;
        f.IconName = input.IconName; f.DisplayOrder = input.DisplayOrder; f.IsActive = input.IsActive;
        await _db.SaveChangesAsync();
        return Ok(f);
    }

    [HttpDelete("features/{id:int}")]
    public async Task<IActionResult> DeleteFeature(int id)
    {
        var f = await _db.TileFeatures.FindAsync(id);
        if (f == null) return NotFound();
        _db.TileFeatures.Remove(f);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Feature deleted." });
    }

    [HttpGet("surfaces")]
    public async Task<IActionResult> GetSurfaces() =>
        Ok((await _db.SurfaceApplications.OrderBy(s => s.DisplayOrder).ToListAsync()).Select(ShowroomMapper.ToDto));

    [HttpPut("surfaces/{id:int}")]
    public async Task<IActionResult> UpdateSurface(int id, [FromBody] SurfaceUpsertRequest req)
    {
        var s = await _db.SurfaceApplications.FindAsync(id);
        if (s == null) return NotFound();
        s.Name = req.Name.Trim();
        s.Slug = string.IsNullOrWhiteSpace(req.Slug) ? ShowroomMapper.Slugify(req.Name) : ShowroomMapper.Slugify(req.Slug);
        s.Tagline = req.Tagline.Trim();
        s.Description = req.Description.Trim();
        s.ImageUrl = req.ImageUrl.Trim();
        s.RecommendedSpecsJson = ShowroomMapper.Serialize(req.RecommendedSpecs ?? new List<string>());
        s.Scene360Id = req.Scene360Id.Trim();
        s.IsActive = req.IsActive;
        s.DisplayOrder = req.DisplayOrder;
        await _db.SaveChangesAsync();
        return Ok(ShowroomMapper.ToDto(s));
    }

    [HttpGet("content")]
    public async Task<IActionResult> GetAllContentBlocks() =>
        Ok(await _db.SiteContentBlocks.OrderBy(c => c.ContentKey).ToListAsync());

    [HttpPut("content/{key}")]
    public async Task<IActionResult> UpsertContentBlock(string key, [FromBody] SiteContentBlock input)
    {
        var block = await _db.SiteContentBlocks.FirstOrDefaultAsync(b => b.ContentKey == key);
        if (block == null)
        {
            block = new SiteContentBlock { ContentKey = key };
            _db.SiteContentBlocks.Add(block);
        }
        block.Title = input.Title;
        block.Subtitle = input.Subtitle;
        block.ContentJson = input.ContentJson;
        block.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(block);
    }

    [HttpGet("catalogs")]
    public async Task<IActionResult> GetCatalogs() =>
        Ok(await _db.CatalogDocuments.OrderBy(c => c.DisplayOrder).ToListAsync());

    [HttpPost("catalogs")]
    public async Task<IActionResult> CreateCatalog([FromBody] CatalogDocument doc)
    {
        doc.CreatedAtUtc = DateTime.UtcNow;
        _db.CatalogDocuments.Add(doc);
        await _db.SaveChangesAsync();
        if (string.IsNullOrWhiteSpace(doc.FileUrl))
        {
            doc.FileUrl = $"/api/catalogs/{doc.Id}/download";
            await _db.SaveChangesAsync();
        }
        return Ok(doc);
    }

    [HttpPut("catalogs/{id:int}")]
    public async Task<IActionResult> UpdateCatalog(int id, [FromBody] CatalogDocument input)
    {
        var doc = await _db.CatalogDocuments.FindAsync(id);
        if (doc == null) return NotFound();
        doc.Title = input.Title; doc.Edition = input.Edition; doc.Description = input.Description;
        doc.CategoryTag = input.CategoryTag;
        doc.FileUrl = string.IsNullOrWhiteSpace(input.FileUrl) ? $"/api/catalogs/{id}/download" : input.FileUrl;
        doc.CoverImageUrl = input.CoverImageUrl; doc.PageCount = input.PageCount;
        doc.FileSizeLabel = input.FileSizeLabel; doc.IsActive = input.IsActive; doc.DisplayOrder = input.DisplayOrder;
        await _db.SaveChangesAsync();
        return Ok(doc);
    }

    [HttpDelete("catalogs/{id:int}")]
    public async Task<IActionResult> DeleteCatalog(int id)
    {
        var doc = await _db.CatalogDocuments.FindAsync(id);
        if (doc == null) return NotFound();
        _db.CatalogDocuments.Remove(doc);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Catalog deleted." });
    }

    // ==================== INQUIRIES & CONTACT MANAGEMENT ====================

    [HttpGet("inquiries/products")]
    public async Task<IActionResult> GetProductInquiries([FromQuery] string? status)
    {
        var query = _db.ProductInquiries.AsQueryable();
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(i => i.Status == status);
        return Ok(await query.OrderByDescending(i => i.CreatedAtUtc).ToListAsync());
    }

    [HttpPatch("inquiries/products/{id:int}/status")]
    public async Task<IActionResult> UpdateProductInquiryStatus(int id, [FromBody] StatusUpdateRequest req)
    {
        if (!AllowedInquiryStatuses.Contains(req.Status))
            return BadRequest(new { message = $"Status must be one of: {string.Join(", ", AllowedInquiryStatuses)}" });

        var inquiry = await _db.ProductInquiries.FindAsync(id);
        if (inquiry == null) return NotFound();

        inquiry.Status = req.Status;
        if (req.AdminNotes != null) inquiry.AdminNotes = req.AdminNotes.Trim();
        inquiry.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(inquiry);
    }

    [HttpGet("inquiries/contacts")]
    public async Task<IActionResult> GetContactRequests([FromQuery] string? status)
    {
        var query = _db.ContactRequests.AsQueryable();
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(c => c.Status == status);
        return Ok(await query.OrderByDescending(c => c.CreatedAtUtc).ToListAsync());
    }

    [HttpPatch("inquiries/contacts/{id:int}/status")]
    public async Task<IActionResult> UpdateContactStatus(int id, [FromBody] StatusUpdateRequest req)
    {
        if (!AllowedContactStatuses.Contains(req.Status))
            return BadRequest(new { message = $"Status must be one of: {string.Join(", ", AllowedContactStatuses)}" });

        var contact = await _db.ContactRequests.FindAsync(id);
        if (contact == null) return NotFound();

        contact.Status = req.Status;
        if (req.AdminNotes != null) contact.AdminNotes = req.AdminNotes.Trim();
        contact.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(contact);
    }

    // ==================== SECURITY AUDIT & EMAIL OUTBOX ====================

    [HttpGet("audit-logs")]
    public async Task<IActionResult> GetAuditLogs() =>
        Ok(await _db.AdminAuthAuditLogs.OrderByDescending(l => l.CreatedAtUtc).Take(50).ToListAsync());

    [HttpGet("email-outbox")]
    public async Task<IActionResult> GetEmailOutbox() =>
        Ok(await _db.EmailOutboxRecords.OrderByDescending(e => e.CreatedAtUtc).Take(50).ToListAsync());
}
