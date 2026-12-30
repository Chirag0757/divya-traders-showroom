using DivyaTraders.Infrastructure.Persistence.Context;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Product;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Infrastructure.Persistence.Repositories;

public class ProductRepository : IProductRepository
{
    private readonly ApplicationDbContext _context;

    public ProductRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<(List<Product> Items, int TotalRecords)> GetPagedAsync(GetProductsRequest request, CancellationToken ct = default)
    {
        var query = _context.Products
            .AsNoTracking()
            .Include(p => p.Category)!
                .ThenInclude(c => c!.BusinessDivision)
            .AsQueryable();

        if (request.BusinessDivisionId.HasValue)
        {
            query = query.Where(p => p.Category != null && p.Category.BusinessDivisionId == request.BusinessDivisionId.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.DivisionSlug))
        {
            var divSlug = request.DivisionSlug.Trim().ToLowerInvariant();
            query = query.Where(p => p.Category != null && p.Category.BusinessDivision != null && p.Category.BusinessDivision.Slug == divSlug);
        }

        if (request.CategoryId.HasValue)
        {
            query = query.Where(p => p.CategoryId == request.CategoryId.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.CategorySlug))
        {
            var slug = request.CategorySlug.Trim().ToLowerInvariant();
            query = query.Where(p => p.Category != null && p.Category.Slug == slug);
        }

        if (!string.IsNullOrWhiteSpace(request.Brand))
        {
            var brandTerm = request.Brand.Trim();
            query = query.Where(p => p.Brand == brandTerm);
        }

        if (request.IsActive.HasValue)
        {
            query = request.IsActive.Value
                ? query.Where(p => p.IsActive && p.Category != null && p.Category.IsActive)
                : query.Where(p => !p.IsActive);
        }

        if (request.IsFeatured.HasValue)
        {
            query = query.Where(p => p.IsFeatured == request.IsFeatured.Value);
        }

        if (request.IsOutOfStock.HasValue)
        {
            query = query.Where(p => p.IsOutOfStock == request.IsOutOfStock.Value);
        }

        if (request.Show360View.HasValue)
        {
            query = query.Where(p => p.Show360View == request.Show360View.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Surface))
        {
            var surfaceTerm = request.Surface.Trim();
            query = query.Where(p => p.ApplicationsJson.Contains(surfaceTerm));
        }

        if (!string.IsNullOrWhiteSpace(request.Finish))
        {
            var finishTerm = request.Finish.Trim();
            query = query.Where(p => p.FinishesJson.Contains(finishTerm));
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(p =>
                p.Name.Contains(term) ||
                p.ProductCode.Contains(term) ||
                p.Brand.Contains(term) ||
                p.ShortDescription.Contains(term) ||
                p.Dimensions.Contains(term) ||
                (p.Category != null && p.Category.Name.Contains(term)) ||
                (p.Category != null && p.Category.BusinessDivision != null && p.Category.BusinessDivision.Name.Contains(term)));
        }

        var totalRecords = await query.CountAsync(ct);

        query = ApplySorting(query, request.SortBy, request.SortDirection);

        // Two-step key-first pagination prevents SQL Server from sorting NVARCHAR(MAX) JSON/text columns
        // before OFFSET/FETCH (which previously caused 14-20s+ queries and frontend timeouts on SQLEXPRESS).
        var pageIds = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(p => p.Id)
            .ToListAsync(ct);

        if (pageIds.Count == 0)
        {
            return (new List<Product>(), totalRecords);
        }

        var itemsUnordered = await _context.Products
            .AsNoTracking()
            .Include(p => p.Category)!
                .ThenInclude(c => c!.BusinessDivision)
            .Where(p => pageIds.Contains(p.Id))
            .ToListAsync(ct);

        var orderMap = pageIds
            .Select((id, index) => new { id, index })
            .ToDictionary(x => x.id, x => x.index);

        var items = itemsUnordered
            .OrderBy(p => orderMap[p.Id])
            .ToList();

        return (items, totalRecords);
    }

    public Task<List<Product>> GetAllAsync(int? categoryId = null, CancellationToken ct = default)
    {
        var query = _context.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .AsQueryable();

        if (categoryId.HasValue)
        {
            query = query.Where(p => p.CategoryId == categoryId.Value);
        }

        return query.OrderByDescending(p => p.UpdatedAtUtc).ThenBy(p => p.Id).ToListAsync(ct);
    }

    public Task<List<Product>> GetActiveForShowroomAsync(string? categorySlug = null, bool? featured = null, CancellationToken ct = default)
    {
        var query = _context.Products
            .AsNoTracking()
            .Include(p => p.Category)!
                .ThenInclude(c => c!.BusinessDivision)
            .Where(p => p.IsActive && p.Category != null && p.Category.IsActive);

        if (!string.IsNullOrWhiteSpace(categorySlug))
        {
            query = query.Where(p => p.Category!.Slug == categorySlug);
        }

        if (featured == true)
        {
            query = query.Where(p => p.IsFeatured);
        }

        return query.OrderBy(p => p.Id).ToListAsync(ct);
    }

    public Task<Product?> GetByIdAsync(int id, bool includeCategory = true, CancellationToken ct = default)
    {
        var query = _context.Products.AsQueryable();
        if (includeCategory) query = query.Include(p => p.Category)!.ThenInclude(c => c!.BusinessDivision);
        return query.FirstOrDefaultAsync(p => p.Id == id, ct);
    }

    public Task<Product?> GetBySlugAsync(string slug, bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.Products
            .AsNoTracking()
            .Include(p => p.Category)!
                .ThenInclude(c => c!.BusinessDivision)
            .Where(p => p.Slug == slug);

        if (activeOnly)
        {
            query = query.Where(p => p.IsActive && p.Category != null && p.Category.IsActive);
        }

        return query.FirstOrDefaultAsync(ct);
    }

    public Task<List<Product>> GetRelatedInCategoryAsync(int categoryId, int currentProductId, int take = 24, CancellationToken ct = default) =>
        _context.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Where(p => p.CategoryId == categoryId && p.IsActive)
            .OrderByDescending(p => p.Id == currentProductId)
            .ThenBy(p => p.Id)
            .Take(take)
            .ToListAsync(ct);

    public Task<List<Product>> GetVisualizerTilesAsync(int take = 24, CancellationToken ct = default) =>
        _context.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Where(p => p.IsActive && p.Show360View && p.Category != null && p.Category.IsActive)
            .OrderByDescending(p => p.IsFeatured)
            .ThenBy(p => p.Id)
            .Take(take)
            .ToListAsync(ct);

    public async Task<(List<string> Finishes, List<string> Applications, List<string> Brands)> GetFilterMetadataByCategoryAsync(string categorySlug, CancellationToken ct = default)
    {
        var slug = categorySlug.Trim().ToLowerInvariant();
        var rows = await _context.Products
            .AsNoTracking()
            .Where(p => p.IsActive && p.Category != null && p.Category.IsActive && p.Category.Slug == slug)
            .Select(p => new { p.FinishesJson, p.ApplicationsJson, p.Brand })
            .ToListAsync(ct);

        var finishes = rows
            .SelectMany(r => DivyaTraders.Application.Common.Helpers.JsonMappingHelper.ParseList(r.FinishesJson))
            .Where(f => !string.IsNullOrWhiteSpace(f))
            .Select(f => f.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(f => f)
            .ToList();

        var applications = rows
            .SelectMany(r => DivyaTraders.Application.Common.Helpers.JsonMappingHelper.ParseList(r.ApplicationsJson))
            .Where(a => !string.IsNullOrWhiteSpace(a))
            .Select(a => a.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(a => a)
            .ToList();

        var brands = rows
            .Select(r => r.Brand)
            .Where(b => !string.IsNullOrWhiteSpace(b))
            .Select(b => b.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(b => b)
            .ToList();

        return (finishes, applications, brands);
    }

    public async Task<Dictionary<int, int>> GetSurfaceCategoryCountsAsync(string surfaceName, CancellationToken ct = default)
    {
        var term = surfaceName.Trim();
        var rows = await _context.Products
            .AsNoTracking()
            .Where(p => p.IsActive && p.Category != null && p.Category.IsActive && p.ApplicationsJson.Contains(term))
            .Select(p => new { p.CategoryId, p.ApplicationsJson })
            .ToListAsync(ct);

        return rows
            .Where(r => DivyaTraders.Application.Common.Helpers.JsonMappingHelper.ParseList(r.ApplicationsJson)
                .Any(a => a.Equals(term, StringComparison.OrdinalIgnoreCase)))
            .GroupBy(r => r.CategoryId)
            .ToDictionary(g => g.Key, g => g.Count());
    }

    public Task<Dictionary<int, int>> GetActiveCountsByCategoryAsync(CancellationToken ct = default) =>
        _context.Products
            .AsNoTracking()
            .Where(p => p.IsActive)
            .GroupBy(p => p.CategoryId)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count, ct);

    public Task<Dictionary<int, int>> GetAllCountsByCategoryAsync(CancellationToken ct = default) =>
        _context.Products
            .AsNoTracking()
            .GroupBy(p => p.CategoryId)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count, ct);

    public Task<bool> SlugExistsAsync(string slug, int? excludeId = null, CancellationToken ct = default) =>
        _context.Products
            .IgnoreQueryFilters()
            .AnyAsync(p => p.Slug == slug && (!excludeId.HasValue || p.Id != excludeId.Value), ct);

    public Task<bool> ProductCodeExistsAsync(string productCode, int? excludeId = null, CancellationToken ct = default) =>
        _context.Products
            .IgnoreQueryFilters()
            .AnyAsync(p => p.ProductCode == productCode && (!excludeId.HasValue || p.Id != excludeId.Value), ct);

    public async Task<Product> AddAsync(Product product, CancellationToken ct = default)
    {
        _context.Products.Add(product);
        await _context.SaveChangesAsync(ct);
        await _context.Entry(product).Reference(p => p.Category).LoadAsync(ct);
        if (product.Category != null)
            await _context.Entry(product.Category).Reference(c => c.BusinessDivision).LoadAsync(ct);
        return product;
    }

    public async Task UpdateAsync(Product product, CancellationToken ct = default)
    {
        _context.Products.Update(product);
        await _context.SaveChangesAsync(ct);
        await _context.Entry(product).Reference(p => p.Category).LoadAsync(ct);
        if (product.Category != null)
            await _context.Entry(product.Category).Reference(c => c.BusinessDivision).LoadAsync(ct);
    }

    public async Task SoftDeleteAsync(Product product, CancellationToken ct = default)
    {
        product.IsDeleted = true;
        product.IsActive = false;
        product.DeletedAtUtc = DateTime.UtcNow;
        product.UpdatedAtUtc = DateTime.UtcNow;
        await _context.SaveChangesAsync(ct);
    }

    public Task<int> CountAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.Products.AsNoTracking();
        if (activeOnly) query = query.Where(p => p.IsActive);
        return query.CountAsync(ct);
    }

    public Task<int> CountByCategoryAsync(int categoryId, bool includeDeleted = false, CancellationToken ct = default)
    {
        var query = includeDeleted
            ? _context.Products.IgnoreQueryFilters().AsNoTracking()
            : _context.Products.AsNoTracking();
        return query.CountAsync(p => p.CategoryId == categoryId, ct);
    }

    public Task<Dictionary<int, Product>> GetAllLookupIgnoreFiltersAsync(CancellationToken ct = default) =>
        _context.Products
            .IgnoreQueryFilters()
            .AsNoTracking()
            .Include(p => p.Category)
            .ToDictionaryAsync(p => p.Id, ct);

    private static IQueryable<Product> ApplySorting(IQueryable<Product> query, string? sortBy, string sortDirection)
    {
        var isDesc = string.Equals(sortDirection, "DESC", StringComparison.OrdinalIgnoreCase);

        return (sortBy?.Trim().ToLowerInvariant()) switch
        {
            "name" => isDesc ? query.OrderByDescending(p => p.Name).ThenBy(p => p.Id) : query.OrderBy(p => p.Name).ThenBy(p => p.Id),
            "productcode" => isDesc ? query.OrderByDescending(p => p.ProductCode).ThenBy(p => p.Id) : query.OrderBy(p => p.ProductCode).ThenBy(p => p.Id),
            "brand" => isDesc ? query.OrderByDescending(p => p.Brand).ThenBy(p => p.Id) : query.OrderBy(p => p.Brand).ThenBy(p => p.Id),
            "categoryid" => isDesc ? query.OrderByDescending(p => p.CategoryId).ThenBy(p => p.Id) : query.OrderBy(p => p.CategoryId).ThenBy(p => p.Id),
            "dimensions" => isDesc ? query.OrderByDescending(p => p.Dimensions).ThenBy(p => p.Id) : query.OrderBy(p => p.Dimensions).ThenBy(p => p.Id),
            "isactive" => isDesc ? query.OrderByDescending(p => p.IsActive).ThenBy(p => p.Id) : query.OrderBy(p => p.IsActive).ThenBy(p => p.Id),
            "isfeatured" => isDesc ? query.OrderByDescending(p => p.IsFeatured).ThenBy(p => p.Id) : query.OrderBy(p => p.IsFeatured).ThenBy(p => p.Id),
            "isoutofstock" => isDesc ? query.OrderByDescending(p => p.IsOutOfStock).ThenBy(p => p.Id) : query.OrderBy(p => p.IsOutOfStock).ThenBy(p => p.Id),
            "createdatutc" => isDesc ? query.OrderByDescending(p => p.CreatedAtUtc).ThenBy(p => p.Id) : query.OrderBy(p => p.CreatedAtUtc).ThenBy(p => p.Id),
            "updatedatutc" => isDesc ? query.OrderByDescending(p => p.UpdatedAtUtc).ThenBy(p => p.Id) : query.OrderBy(p => p.UpdatedAtUtc).ThenBy(p => p.Id),
            _ => isDesc ? query.OrderByDescending(p => p.Id) : query.OrderBy(p => p.Id)
        };
    }
}
