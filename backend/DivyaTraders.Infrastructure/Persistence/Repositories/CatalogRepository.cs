using DivyaTraders.Infrastructure.Persistence.Context;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Catalog;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Infrastructure.Persistence.Repositories;

public class CatalogRepository : ICatalogRepository
{
    private readonly ApplicationDbContext _context;

    public CatalogRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<(List<CatalogDocument> Items, int TotalRecords)> GetPagedAsync(GetCatalogsRequest request, CancellationToken ct = default)
    {
        var query = _context.CatalogDocuments.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.CategoryTag))
        {
            var tag = request.CategoryTag.Trim();
            query = query.Where(c => c.CategoryTag == tag);
        }

        if (!string.IsNullOrWhiteSpace(request.Edition))
        {
            var edition = request.Edition.Trim();
            query = query.Where(c => c.Edition.Contains(edition));
        }

        if (request.IsActive.HasValue)
        {
            query = query.Where(c => c.IsActive == request.IsActive.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(c =>
                c.Title.Contains(term) ||
                c.Description.Contains(term) ||
                c.CategoryTag.Contains(term) ||
                c.Edition.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);

        query = ApplySorting(query, request.SortBy, request.SortDirection);

        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        return (items, totalRecords);
    }

    public Task<List<CatalogDocument>> GetAllAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.CatalogDocuments.AsNoTracking().AsQueryable();
        if (activeOnly) query = query.Where(c => c.IsActive);
        return query.OrderBy(c => c.DisplayOrder).ThenBy(c => c.Id).ToListAsync(ct);
    }

    public Task<CatalogDocument?> GetByIdAsync(int id, bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.CatalogDocuments.AsQueryable();
        if (activeOnly) query = query.AsNoTracking().Where(c => c.IsActive);
        return query.FirstOrDefaultAsync(c => c.Id == id, ct);
    }

    public async Task<CatalogDocument> AddAsync(CatalogDocument catalog, CancellationToken ct = default)
    {
        _context.CatalogDocuments.Add(catalog);
        await _context.SaveChangesAsync(ct);
        return catalog;
    }

    public async Task UpdateAsync(CatalogDocument catalog, CancellationToken ct = default)
    {
        _context.CatalogDocuments.Update(catalog);
        await _context.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(CatalogDocument catalog, CancellationToken ct = default)
    {
        _context.CatalogDocuments.Remove(catalog);
        await _context.SaveChangesAsync(ct);
    }

    private static IQueryable<CatalogDocument> ApplySorting(IQueryable<CatalogDocument> query, string? sortBy, string sortDirection)
    {
        var isDesc = string.Equals(sortDirection, "DESC", StringComparison.OrdinalIgnoreCase);

        return (sortBy?.Trim().ToLowerInvariant()) switch
        {
            "title" => isDesc ? query.OrderByDescending(c => c.Title).ThenBy(c => c.Id) : query.OrderBy(c => c.Title).ThenBy(c => c.Id),
            "edition" => isDesc ? query.OrderByDescending(c => c.Edition).ThenBy(c => c.Id) : query.OrderBy(c => c.Edition).ThenBy(c => c.Id),
            "categorytag" => isDesc ? query.OrderByDescending(c => c.CategoryTag).ThenBy(c => c.Id) : query.OrderBy(c => c.CategoryTag).ThenBy(c => c.Id),
            "pagecount" => isDesc ? query.OrderByDescending(c => c.PageCount).ThenBy(c => c.Id) : query.OrderBy(c => c.PageCount).ThenBy(c => c.Id),
            "isactive" => isDesc ? query.OrderByDescending(c => c.IsActive).ThenBy(c => c.Id) : query.OrderBy(c => c.IsActive).ThenBy(c => c.Id),
            "createdatutc" => isDesc ? query.OrderByDescending(c => c.CreatedAtUtc).ThenBy(c => c.Id) : query.OrderBy(c => c.CreatedAtUtc).ThenBy(c => c.Id),
            _ => isDesc ? query.OrderByDescending(c => c.DisplayOrder).ThenBy(c => c.Id) : query.OrderBy(c => c.DisplayOrder).ThenBy(c => c.Id)
        };
    }
}
