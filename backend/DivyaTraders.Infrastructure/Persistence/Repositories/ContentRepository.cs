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

    public async Task UpdateSurfaceAsync(SurfaceApplication surface, CancellationToken ct = default)
    {
        _context.SurfaceApplications.Update(surface);
        await _context.SaveChangesAsync(ct);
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

    public Task<List<AdminAuthAuditLog>> GetRecentAuditLogsAsync(int take = 50, CancellationToken ct = default) =>
        _context.AdminAuthAuditLogs.AsNoTracking().OrderByDescending(l => l.CreatedAtUtc).Take(take).ToListAsync(ct);

    public Task<List<EmailOutboxRecord>> GetRecentEmailOutboxAsync(int take = 50, CancellationToken ct = default) =>
        _context.EmailOutboxRecords.AsNoTracking().OrderByDescending(e => e.CreatedAtUtc).Take(take).ToListAsync(ct);
}
