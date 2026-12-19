using DivyaTraders.Infrastructure.Persistence.Context;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.PacardService;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Infrastructure.Persistence.Repositories;

public class PacardServiceRepository : IPacardServiceRepository
{
    private readonly ApplicationDbContext _context;

    public PacardServiceRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<(List<PacardService> Items, int TotalRecords)> GetPagedAsync(GetPacardServicesRequest request, CancellationToken ct = default)
    {
        var query = _context.PacardServices.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.ServiceType))
        {
            var type = request.ServiceType.Trim();
            query = query.Where(s => s.ServiceType == type);
        }

        if (request.IsActive.HasValue)
        {
            query = query.Where(s => s.IsActive == request.IsActive.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(s =>
                s.Title.Contains(term) ||
                s.ServiceCode.Contains(term) ||
                s.ServiceType.Contains(term) ||
                s.Summary.Contains(term) ||
                s.Description.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);

        query = ApplySorting(query, request.SortBy, request.SortDirection);

        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        return (items, totalRecords);
    }

    public Task<List<PacardService>> GetAllAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.PacardServices.AsNoTracking().AsQueryable();
        if (activeOnly) query = query.Where(s => s.IsActive);
        return query.OrderBy(s => s.DisplayOrder).ThenBy(s => s.Id).ToListAsync(ct);
    }

    public Task<PacardService?> GetByIdAsync(int id, CancellationToken ct = default) =>
        _context.PacardServices.FirstOrDefaultAsync(s => s.Id == id, ct);

    public Task<PacardService?> GetBySlugAsync(string slug, bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.PacardServices.AsNoTracking().Where(s => s.Slug == slug);
        if (activeOnly) query = query.Where(s => s.IsActive);
        return query.FirstOrDefaultAsync(ct);
    }

    public async Task<PacardService> AddAsync(PacardService service, CancellationToken ct = default)
    {
        _context.PacardServices.Add(service);
        await _context.SaveChangesAsync(ct);
        return service;
    }

    public async Task UpdateAsync(PacardService service, CancellationToken ct = default)
    {
        _context.PacardServices.Update(service);
        await _context.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(PacardService service, CancellationToken ct = default)
    {
        _context.PacardServices.Remove(service);
        await _context.SaveChangesAsync(ct);
    }

    private static IQueryable<PacardService> ApplySorting(IQueryable<PacardService> query, string? sortBy, string sortDirection)
    {
        var isDesc = string.Equals(sortDirection, "DESC", StringComparison.OrdinalIgnoreCase);

        return (sortBy?.Trim().ToLowerInvariant()) switch
        {
            "title" => isDesc ? query.OrderByDescending(s => s.Title).ThenBy(s => s.Id) : query.OrderBy(s => s.Title).ThenBy(s => s.Id),
            "servicecode" => isDesc ? query.OrderByDescending(s => s.ServiceCode).ThenBy(s => s.Id) : query.OrderBy(s => s.ServiceCode).ThenBy(s => s.Id),
            "servicetype" => isDesc ? query.OrderByDescending(s => s.ServiceType).ThenBy(s => s.Id) : query.OrderBy(s => s.ServiceType).ThenBy(s => s.Id),
            "isactive" => isDesc ? query.OrderByDescending(s => s.IsActive).ThenBy(s => s.Id) : query.OrderBy(s => s.IsActive).ThenBy(s => s.Id),
            "createdatutc" => isDesc ? query.OrderByDescending(s => s.CreatedAtUtc).ThenBy(s => s.Id) : query.OrderBy(s => s.CreatedAtUtc).ThenBy(s => s.Id),
            _ => isDesc ? query.OrderByDescending(s => s.DisplayOrder).ThenBy(s => s.Id) : query.OrderBy(s => s.DisplayOrder).ThenBy(s => s.Id)
        };
    }
}
