using DivyaTraders.Application.Common;
using DivyaTraders.Infrastructure.Persistence.Context;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Infrastructure.Persistence.Repositories;

public class ContentRepository : IContentRepository
{
    private readonly ApplicationDbContext _context;

    public ContentRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<(List<HeroBanner> Items, int TotalRecords)> GetPagedBannersAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default)
    {
        var query = _context.HeroBanners.AsNoTracking().AsQueryable();
        if (isActive.HasValue)
        {
            query = query.Where(b => b.IsActive == isActive.Value);
        }
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(b => b.Title.Contains(term) || b.Subtitle.Contains(term) || b.Description.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);
        var isDesc = string.Equals(request.SortDirection, "DESC", StringComparison.OrdinalIgnoreCase);
        query = (request.SortBy?.Trim().ToLowerInvariant()) switch
        {
            "title" => isDesc ? query.OrderByDescending(b => b.Title).ThenBy(b => b.Id) : query.OrderBy(b => b.Title).ThenBy(b => b.Id),
            "isactive" => isDesc ? query.OrderByDescending(b => b.IsActive).ThenBy(b => b.Id) : query.OrderBy(b => b.IsActive).ThenBy(b => b.Id),
            _ => isDesc ? query.OrderByDescending(b => b.DisplayOrder).ThenBy(b => b.Id) : query.OrderBy(b => b.DisplayOrder).ThenBy(b => b.Id)
        };

        var items = await query.Skip((request.PageNumber - 1) * request.PageSize).Take(request.PageSize).ToListAsync(ct);
        return (items, totalRecords);
    }

    public Task<List<HeroBanner>> GetBannersAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.HeroBanners.AsNoTracking().AsQueryable();
        if (activeOnly) query = query.Where(b => b.IsActive);
        return query.OrderBy(b => b.DisplayOrder).ToListAsync(ct);
    }

    public Task<HeroBanner?> GetBannerByIdAsync(int id, CancellationToken ct = default) =>
        _context.HeroBanners.FirstOrDefaultAsync(b => b.Id == id, ct);

    public async Task<HeroBanner> AddBannerAsync(HeroBanner banner, CancellationToken ct = default)
    {
        _context.HeroBanners.Add(banner);
        await _context.SaveChangesAsync(ct);
        return banner;
    }

    public async Task UpdateBannerAsync(HeroBanner banner, CancellationToken ct = default)
    {
        _context.HeroBanners.Update(banner);
        await _context.SaveChangesAsync(ct);
    }

    public async Task DeleteBannerAsync(HeroBanner banner, CancellationToken ct = default)
    {
        _context.HeroBanners.Remove(banner);
        await _context.SaveChangesAsync(ct);
    }

    public async Task<(List<AchievementStat> Items, int TotalRecords)> GetPagedAchievementsAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default)
    {
        var query = _context.AchievementStats.AsNoTracking().AsQueryable();
        if (isActive.HasValue) query = query.Where(a => a.IsActive == isActive.Value);
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(a => a.Label.Contains(term) || a.Description.Contains(term) || a.Suffix.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);
        var isDesc = string.Equals(request.SortDirection, "DESC", StringComparison.OrdinalIgnoreCase);
        query = (request.SortBy?.Trim().ToLowerInvariant()) switch
        {
            "label" => isDesc ? query.OrderByDescending(a => a.Label).ThenBy(a => a.Id) : query.OrderBy(a => a.Label).ThenBy(a => a.Id),
            "numericvalue" => isDesc ? query.OrderByDescending(a => a.NumericValue).ThenBy(a => a.Id) : query.OrderBy(a => a.NumericValue).ThenBy(a => a.Id),
            _ => isDesc ? query.OrderByDescending(a => a.DisplayOrder).ThenBy(a => a.Id) : query.OrderBy(a => a.DisplayOrder).ThenBy(a => a.Id)
        };

        var items = await query.Skip((request.PageNumber - 1) * request.PageSize).Take(request.PageSize).ToListAsync(ct);
        return (items, totalRecords);
    }

    public Task<List<AchievementStat>> GetAchievementsAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.AchievementStats.AsNoTracking().AsQueryable();
        if (activeOnly) query = query.Where(a => a.IsActive);
        return query.OrderBy(a => a.DisplayOrder).ToListAsync(ct);
    }

    public Task<AchievementStat?> GetAchievementByIdAsync(int id, CancellationToken ct = default) =>
        _context.AchievementStats.FirstOrDefaultAsync(a => a.Id == id, ct);

    public async Task<AchievementStat> AddAchievementAsync(AchievementStat stat, CancellationToken ct = default)
    {
        _context.AchievementStats.Add(stat);
        await _context.SaveChangesAsync(ct);
        return stat;
    }

    public async Task UpdateAchievementAsync(AchievementStat stat, CancellationToken ct = default)
    {
        _context.AchievementStats.Update(stat);
        await _context.SaveChangesAsync(ct);
    }

    public async Task DeleteAchievementAsync(AchievementStat stat, CancellationToken ct = default)
    {
        _context.AchievementStats.Remove(stat);
        await _context.SaveChangesAsync(ct);
    }

    public async Task<(List<TileFeature> Items, int TotalRecords)> GetPagedFeaturesAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default)
    {
        var query = _context.TileFeatures.AsNoTracking().AsQueryable();
        if (isActive.HasValue) query = query.Where(f => f.IsActive == isActive.Value);
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(f => f.Title.Contains(term) || f.Description.Contains(term) || f.TechnicalNote.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);
        var isDesc = string.Equals(request.SortDirection, "DESC", StringComparison.OrdinalIgnoreCase);
        query = (request.SortBy?.Trim().ToLowerInvariant()) switch
        {
            "title" => isDesc ? query.OrderByDescending(f => f.Title).ThenBy(f => f.Id) : query.OrderBy(f => f.Title).ThenBy(f => f.Id),
            "isactive" => isDesc ? query.OrderByDescending(f => f.IsActive).ThenBy(f => f.Id) : query.OrderBy(f => f.IsActive).ThenBy(f => f.Id),
            _ => isDesc ? query.OrderByDescending(f => f.DisplayOrder).ThenBy(f => f.Id) : query.OrderBy(f => f.DisplayOrder).ThenBy(f => f.Id)
        };

        var items = await query.Skip((request.PageNumber - 1) * request.PageSize).Take(request.PageSize).ToListAsync(ct);
        return (items, totalRecords);
    }

    public Task<List<TileFeature>> GetFeaturesAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.TileFeatures.AsNoTracking().AsQueryable();
        if (activeOnly) query = query.Where(f => f.IsActive);
        return query.OrderBy(f => f.DisplayOrder).ToListAsync(ct);
    }

    public Task<TileFeature?> GetFeatureByIdAsync(int id, CancellationToken ct = default) =>
        _context.TileFeatures.FirstOrDefaultAsync(f => f.Id == id, ct);

    public async Task<TileFeature> AddFeatureAsync(TileFeature feature, CancellationToken ct = default)
    {
        _context.TileFeatures.Add(feature);
        await _context.SaveChangesAsync(ct);
        return feature;
    }

    public async Task UpdateFeatureAsync(TileFeature feature, CancellationToken ct = default)
    {
        _context.TileFeatures.Update(feature);
        await _context.SaveChangesAsync(ct);
    }

    public async Task DeleteFeatureAsync(TileFeature feature, CancellationToken ct = default)
    {
        _context.TileFeatures.Remove(feature);
        await _context.SaveChangesAsync(ct);
    }

    public async Task<(List<SurfaceApplication> Items, int TotalRecords)> GetPagedSurfacesAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default)
    {
        var query = _context.SurfaceApplications.AsNoTracking().AsQueryable();
        if (isActive.HasValue) query = query.Where(s => s.IsActive == isActive.Value);
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(s => s.Name.Contains(term) || s.Slug.Contains(term) || s.Tagline.Contains(term) || s.Description.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);
        var isDesc = string.Equals(request.SortDirection, "DESC", StringComparison.OrdinalIgnoreCase);
        query = (request.SortBy?.Trim().ToLowerInvariant()) switch
        {
            "name" => isDesc ? query.OrderByDescending(s => s.Name).ThenBy(s => s.Id) : query.OrderBy(s => s.Name).ThenBy(s => s.Id),
            "isactive" => isDesc ? query.OrderByDescending(s => s.IsActive).ThenBy(s => s.Id) : query.OrderBy(s => s.IsActive).ThenBy(s => s.Id),
            _ => isDesc ? query.OrderByDescending(s => s.DisplayOrder).ThenBy(s => s.Id) : query.OrderBy(s => s.DisplayOrder).ThenBy(s => s.Id)
        };

        var items = await query.Skip((request.PageNumber - 1) * request.PageSize).Take(request.PageSize).ToListAsync(ct);
        return (items, totalRecords);
    }

    public Task<List<SurfaceApplication>> GetSurfacesAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.SurfaceApplications.AsNoTracking().AsQueryable();
        if (activeOnly) query = query.Where(s => s.IsActive);
        return query.OrderBy(s => s.DisplayOrder).ToListAsync(ct);
    }

    public Task<SurfaceApplication?> GetSurfaceByIdAsync(int id, CancellationToken ct = default) =>
        _context.SurfaceApplications.FirstOrDefaultAsync(s => s.Id == id, ct);

    public Task<SurfaceApplication?> GetSurfaceBySlugAsync(string slug, bool activeOnly = false, CancellationToken ct = default)
    {
        var query = _context.SurfaceApplications.AsNoTracking().Where(s => s.Slug == slug);
        if (activeOnly) query = query.Where(s => s.IsActive);
        return query.FirstOrDefaultAsync(ct);
    }

    public Task<bool> SurfaceSlugExistsAsync(string slug, int? excludeId = null, CancellationToken ct = default) =>
        _context.SurfaceApplications.AnyAsync(s => s.Slug == slug && (!excludeId.HasValue || s.Id != excludeId.Value), ct);

    public async Task<SurfaceApplication> AddSurfaceAsync(SurfaceApplication surface, CancellationToken ct = default)
    {
        _context.SurfaceApplications.Add(surface);
        await _context.SaveChangesAsync(ct);
        return surface;
    }

    public async Task UpdateSurfaceAsync(SurfaceApplication surface, CancellationToken ct = default)
    {
        _context.SurfaceApplications.Update(surface);
        await _context.SaveChangesAsync(ct);
    }

    public async Task DeleteSurfaceAsync(SurfaceApplication surface, CancellationToken ct = default)
    {
        _context.SurfaceApplications.Remove(surface);
        await _context.SaveChangesAsync(ct);
    }

    public async Task<(List<SiteContentBlock> Items, int TotalRecords)> GetPagedContentBlocksAsync(PaginationRequest request, CancellationToken ct = default)
    {
        var query = _context.SiteContentBlocks.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(c => c.ContentKey.Contains(term) || c.Title.Contains(term) || c.Subtitle.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);
        var isDesc = string.Equals(request.SortDirection, "DESC", StringComparison.OrdinalIgnoreCase);
        query = (request.SortBy?.Trim().ToLowerInvariant()) switch
        {
            "title" => isDesc ? query.OrderByDescending(c => c.Title).ThenBy(c => c.Id) : query.OrderBy(c => c.Title).ThenBy(c => c.Id),
            "updatedatutc" => isDesc ? query.OrderByDescending(c => c.UpdatedAtUtc).ThenBy(c => c.Id) : query.OrderBy(c => c.UpdatedAtUtc).ThenBy(c => c.Id),
            _ => isDesc ? query.OrderByDescending(c => c.ContentKey).ThenBy(c => c.Id) : query.OrderBy(c => c.ContentKey).ThenBy(c => c.Id)
        };

        var items = await query.Skip((request.PageNumber - 1) * request.PageSize).Take(request.PageSize).ToListAsync(ct);
        return (items, totalRecords);
    }

    public Task<List<SiteContentBlock>> GetAllContentBlocksAsync(CancellationToken ct = default) =>
        _context.SiteContentBlocks.AsNoTracking().OrderBy(c => c.ContentKey).ToListAsync(ct);

    public Task<SiteContentBlock?> GetContentBlockByKeyAsync(string key, CancellationToken ct = default) =>
        _context.SiteContentBlocks.AsNoTracking().FirstOrDefaultAsync(b => b.ContentKey == key, ct);

    public async Task<SiteContentBlock> UpsertContentBlockAsync(string key, SiteContentBlock input, CancellationToken ct = default)
    {
        var block = await _context.SiteContentBlocks.FirstOrDefaultAsync(b => b.ContentKey == key, ct);
        if (block == null)
        {
            block = new SiteContentBlock { ContentKey = key };
            _context.SiteContentBlocks.Add(block);
        }
        block.Title = input.Title;
        block.Subtitle = input.Subtitle;
        block.ContentJson = input.ContentJson;
        block.UpdatedAtUtc = DateTime.UtcNow;
        await _context.SaveChangesAsync(ct);
        return block;
    }

    public async Task<(List<AdminAuthAuditLog> Items, int TotalRecords)> GetPagedAuditLogsAsync(PaginationRequest request, CancellationToken ct = default)
    {
        var query = _context.AdminAuthAuditLogs.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(l => l.Email.Contains(term) || l.EventType.Contains(term) || l.Details.Contains(term) || l.IpAddress.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);
        var isDesc = !string.Equals(request.SortDirection, "ASC", StringComparison.OrdinalIgnoreCase);
        query = (request.SortBy?.Trim().ToLowerInvariant()) switch
        {
            "email" => isDesc ? query.OrderByDescending(l => l.Email).ThenBy(l => l.Id) : query.OrderBy(l => l.Email).ThenBy(l => l.Id),
            "eventtype" => isDesc ? query.OrderByDescending(l => l.EventType).ThenBy(l => l.Id) : query.OrderBy(l => l.EventType).ThenBy(l => l.Id),
            _ => isDesc ? query.OrderByDescending(l => l.CreatedAtUtc).ThenBy(l => l.Id) : query.OrderBy(l => l.CreatedAtUtc).ThenBy(l => l.Id)
        };

        var items = await query.Skip((request.PageNumber - 1) * request.PageSize).Take(request.PageSize).ToListAsync(ct);
        return (items, totalRecords);
    }

    public Task<List<AdminAuthAuditLog>> GetRecentAuditLogsAsync(int take = 50, CancellationToken ct = default) =>
        _context.AdminAuthAuditLogs.AsNoTracking().OrderByDescending(l => l.CreatedAtUtc).Take(take).ToListAsync(ct);

    public async Task<(List<EmailOutboxRecord> Items, int TotalRecords)> GetPagedEmailOutboxAsync(PaginationRequest request, CancellationToken ct = default)
    {
        var query = _context.EmailOutboxRecords.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(e => e.RecipientEmail.Contains(term) || e.Subject.Contains(term) || e.JobType.Contains(term) || e.Status.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);
        var isDesc = !string.Equals(request.SortDirection, "ASC", StringComparison.OrdinalIgnoreCase);
        query = (request.SortBy?.Trim().ToLowerInvariant()) switch
        {
            "recipientemail" => isDesc ? query.OrderByDescending(e => e.RecipientEmail).ThenBy(e => e.Id) : query.OrderBy(e => e.RecipientEmail).ThenBy(e => e.Id),
            "status" => isDesc ? query.OrderByDescending(e => e.Status).ThenBy(e => e.Id) : query.OrderBy(e => e.Status).ThenBy(e => e.Id),
            "jobtype" => isDesc ? query.OrderByDescending(e => e.JobType).ThenBy(e => e.Id) : query.OrderBy(e => e.JobType).ThenBy(e => e.Id),
            _ => isDesc ? query.OrderByDescending(e => e.CreatedAtUtc).ThenBy(e => e.Id) : query.OrderBy(e => e.CreatedAtUtc).ThenBy(e => e.Id)
        };

        var items = await query.Skip((request.PageNumber - 1) * request.PageSize).Take(request.PageSize).ToListAsync(ct);
        return (items, totalRecords);
    }

    public Task<List<EmailOutboxRecord>> GetRecentEmailOutboxAsync(int take = 50, CancellationToken ct = default) =>
        _context.EmailOutboxRecords.AsNoTracking().OrderByDescending(e => e.CreatedAtUtc).Take(take).ToListAsync(ct);
}
