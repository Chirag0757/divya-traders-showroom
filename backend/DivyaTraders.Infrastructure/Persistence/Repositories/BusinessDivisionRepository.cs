using DivyaTraders.Application.DTOs.Requests.Division;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Infrastructure.Persistence.Repositories;

public class BusinessDivisionRepository : IBusinessDivisionRepository
{
    private readonly ApplicationDbContext _context;

    public BusinessDivisionRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<(List<BusinessDivision> Items, int TotalRecords)> GetPagedAsync(GetBusinessDivisionsRequest request, CancellationToken ct = default)
    {
        var query = _context.BusinessDivisions.AsNoTracking().AsQueryable();

        if (request.IsActive.HasValue)
            query = query.Where(d => d.IsActive == request.IsActive.Value);

        if (request.IsFeatured.HasValue)
            query = query.Where(d => d.IsFeatured == request.IsFeatured.Value);

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(d =>
                d.Name.Contains(term) ||
                d.Slug.Contains(term) ||
                d.Tagline.Contains(term) ||
                d.Description.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);
        query = ApplySorting(query, request.SortBy, request.SortDirection);

        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        return (items, totalRecords);
    }

    public Task<List<BusinessDivision>> GetAllAsync(bool activeOnly = false, bool featuredOnly = false, CancellationToken ct = default)
    {
        var query = _context.BusinessDivisions.AsNoTracking().AsQueryable();
        if (activeOnly) query = query.Where(d => d.IsActive);
        if (featuredOnly) query = query.Where(d => d.IsFeatured);
        return query.OrderBy(d => d.DisplayOrder).ThenBy(d => d.Name).ThenBy(d => d.Id).ToListAsync(ct);
    }

    public Task<BusinessDivision?> GetByIdAsync(int id, CancellationToken ct = default) =>
        _context.BusinessDivisions.FirstOrDefaultAsync(d => d.Id == id, ct);

    public Task<BusinessDivision?> GetBySlugAsync(string slug, bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.BusinessDivisions.AsNoTracking().Where(d => d.Slug == slug);
        if (activeOnly) query = query.Where(d => d.IsActive);
        return query.FirstOrDefaultAsync(ct);
    }

    public Task<bool> SlugExistsAsync(string slug, int? excludeId = null, CancellationToken ct = default) =>
        _context.BusinessDivisions.AnyAsync(d => d.Slug == slug && (!excludeId.HasValue || d.Id != excludeId.Value), ct);

    public Task<int> CountCategoriesAsync(int divisionId, CancellationToken ct = default) =>
        _context.Categories.AsNoTracking().CountAsync(c => c.BusinessDivisionId == divisionId, ct);

    public async Task<BusinessDivision> AddAsync(BusinessDivision division, CancellationToken ct = default)
    {
        _context.BusinessDivisions.Add(division);
        await _context.SaveChangesAsync(ct);
        return division;
    }

    public async Task UpdateAsync(BusinessDivision division, CancellationToken ct = default)
    {
        _context.BusinessDivisions.Update(division);
        await _context.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(BusinessDivision division, CancellationToken ct = default)
    {
        _context.BusinessDivisions.Remove(division);
        await _context.SaveChangesAsync(ct);
    }

    public Task<int> CountAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.BusinessDivisions.AsNoTracking();
        if (activeOnly) query = query.Where(d => d.IsActive);
        return query.CountAsync(ct);
    }

    private static IQueryable<BusinessDivision> ApplySorting(IQueryable<BusinessDivision> query, string? sortBy, string sortDirection)
    {
        var isDesc = string.Equals(sortDirection, "DESC", StringComparison.OrdinalIgnoreCase);

        return (sortBy?.Trim().ToLowerInvariant()) switch
        {
            "name" => isDesc ? query.OrderByDescending(d => d.Name).ThenBy(d => d.Id) : query.OrderBy(d => d.Name).ThenBy(d => d.Id),
            "slug" => isDesc ? query.OrderByDescending(d => d.Slug).ThenBy(d => d.Id) : query.OrderBy(d => d.Slug).ThenBy(d => d.Id),
            "producttemplatetype" => isDesc ? query.OrderByDescending(d => d.ProductTemplateType).ThenBy(d => d.Id) : query.OrderBy(d => d.ProductTemplateType).ThenBy(d => d.Id),
            "isactive" => isDesc ? query.OrderByDescending(d => d.IsActive).ThenBy(d => d.Id) : query.OrderBy(d => d.IsActive).ThenBy(d => d.Id),
            "isfeatured" => isDesc ? query.OrderByDescending(d => d.IsFeatured).ThenBy(d => d.Id) : query.OrderBy(d => d.IsFeatured).ThenBy(d => d.Id),
            "createdatutc" => isDesc ? query.OrderByDescending(d => d.CreatedAtUtc).ThenBy(d => d.Id) : query.OrderBy(d => d.CreatedAtUtc).ThenBy(d => d.Id),
            "updatedatutc" => isDesc ? query.OrderByDescending(d => d.UpdatedAtUtc).ThenBy(d => d.Id) : query.OrderBy(d => d.UpdatedAtUtc).ThenBy(d => d.Id),
            _ => isDesc ? query.OrderByDescending(d => d.DisplayOrder).ThenBy(d => d.Id) : query.OrderBy(d => d.DisplayOrder).ThenBy(d => d.Id)
        };
    }
}
