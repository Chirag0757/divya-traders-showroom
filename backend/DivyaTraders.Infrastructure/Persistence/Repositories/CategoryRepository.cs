using DivyaTraders.Infrastructure.Persistence.Context;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Category;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Infrastructure.Persistence.Repositories;

public class CategoryRepository : ICategoryRepository
{
    private readonly ApplicationDbContext _context;

    public CategoryRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<(List<Category> Items, int TotalRecords)> GetPagedAsync(GetCategoriesRequest request, CancellationToken ct = default)
    {
        var query = _context.Categories
            .AsNoTracking()
            .Include(c => c.BusinessDivision)
            .AsQueryable();

        if (request.BusinessDivisionId.HasValue)
        {
            query = query.Where(c => c.BusinessDivisionId == request.BusinessDivisionId.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.DivisionSlug))
        {
            var divSlug = request.DivisionSlug.Trim().ToLowerInvariant();
            query = query.Where(c => c.BusinessDivision != null && c.BusinessDivision.Slug == divSlug);
        }

        if (!string.IsNullOrWhiteSpace(request.CategoryName))
        {
            var nameTerm = request.CategoryName.Trim();
            query = query.Where(c => c.Name.Contains(nameTerm));
        }

        if (request.IsActive.HasValue)
        {
            query = query.Where(c => c.IsActive == request.IsActive.Value);
        }

        if (request.IsFeatured.HasValue)
        {
            query = query.Where(c => c.IsFeatured == request.IsFeatured.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(c =>
                c.Name.Contains(term) ||
                c.Slug.Contains(term) ||
                c.Description.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);

        query = ApplySorting(query, request.SortBy, request.SortDirection);

        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        return (items, totalRecords);
    }

    public Task<List<Category>> GetAllAsync(bool activeOnly = false, bool featuredOnly = false, CancellationToken ct = default)
    {
        var query = _context.Categories.AsNoTracking().Include(c => c.BusinessDivision).AsQueryable();
        if (activeOnly) query = query.Where(c => c.IsActive);
        if (featuredOnly) query = query.Where(c => c.IsFeatured);
        return query.OrderBy(c => c.DisplayOrder).ThenBy(c => c.Name).ThenBy(c => c.Id).ToListAsync(ct);
    }

    public Task<Category?> GetByIdAsync(int id, CancellationToken ct = default) =>
        _context.Categories.Include(c => c.BusinessDivision).FirstOrDefaultAsync(c => c.Id == id, ct);

    public Task<Category?> GetBySlugAsync(string slug, bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.Categories.AsNoTracking().Include(c => c.BusinessDivision).Where(c => c.Slug == slug);
        if (activeOnly) query = query.Where(c => c.IsActive);
        return query.FirstOrDefaultAsync(ct);
    }

    public Task<bool> SlugExistsAsync(string slug, int? excludeId = null, CancellationToken ct = default) =>
        _context.Categories.AnyAsync(c => c.Slug == slug && (!excludeId.HasValue || c.Id != excludeId.Value), ct);

    public async Task<Category> AddAsync(Category category, CancellationToken ct = default)
    {
        _context.Categories.Add(category);
        await _context.SaveChangesAsync(ct);
        await _context.Entry(category).Reference(c => c.BusinessDivision).LoadAsync(ct);
        return category;
    }

    public async Task UpdateAsync(Category category, CancellationToken ct = default)
    {
        _context.Categories.Update(category);
        await _context.SaveChangesAsync(ct);
        await _context.Entry(category).Reference(c => c.BusinessDivision).LoadAsync(ct);
    }

    public async Task DeleteAsync(Category category, CancellationToken ct = default)
    {
        _context.Categories.Remove(category);
        await _context.SaveChangesAsync(ct);
    }

    public Task<int> CountAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.Categories.AsNoTracking();
        if (activeOnly) query = query.Where(c => c.IsActive);
        return query.CountAsync(ct);
    }

    private static IQueryable<Category> ApplySorting(IQueryable<Category> query, string? sortBy, string sortDirection)
    {
        var isDesc = string.Equals(sortDirection, "DESC", StringComparison.OrdinalIgnoreCase);

        return (sortBy?.Trim().ToLowerInvariant()) switch
        {
            "name" => isDesc ? query.OrderByDescending(c => c.Name).ThenBy(c => c.Id) : query.OrderBy(c => c.Name).ThenBy(c => c.Id),
            "slug" => isDesc ? query.OrderByDescending(c => c.Slug).ThenBy(c => c.Id) : query.OrderBy(c => c.Slug).ThenBy(c => c.Id),
            "isactive" => isDesc ? query.OrderByDescending(c => c.IsActive).ThenBy(c => c.Id) : query.OrderBy(c => c.IsActive).ThenBy(c => c.Id),
            "isfeatured" => isDesc ? query.OrderByDescending(c => c.IsFeatured).ThenBy(c => c.Id) : query.OrderBy(c => c.IsFeatured).ThenBy(c => c.Id),
            "createdatutc" => isDesc ? query.OrderByDescending(c => c.CreatedAtUtc).ThenBy(c => c.Id) : query.OrderBy(c => c.CreatedAtUtc).ThenBy(c => c.Id),
            "updatedatutc" => isDesc ? query.OrderByDescending(c => c.UpdatedAtUtc).ThenBy(c => c.Id) : query.OrderBy(c => c.UpdatedAtUtc).ThenBy(c => c.Id),
            _ => isDesc ? query.OrderByDescending(c => c.DisplayOrder).ThenBy(c => c.Id) : query.OrderBy(c => c.DisplayOrder).ThenBy(c => c.Id)
        };
    }
}
