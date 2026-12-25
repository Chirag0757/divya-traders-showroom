using DivyaTraders.Application.Common;
using DivyaTraders.Domain.Entities;

namespace DivyaTraders.Application.Interfaces.Repositories;

public interface IContentRepository
{
    Task<(List<HeroBanner> Items, int TotalRecords)> GetPagedBannersAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default);
    Task<List<HeroBanner>> GetBannersAsync(bool activeOnly = false, CancellationToken ct = default);
    Task<HeroBanner?> GetBannerByIdAsync(int id, CancellationToken ct = default);
    Task<HeroBanner> AddBannerAsync(HeroBanner banner, CancellationToken ct = default);
    Task UpdateBannerAsync(HeroBanner banner, CancellationToken ct = default);
    Task DeleteBannerAsync(HeroBanner banner, CancellationToken ct = default);

    Task<(List<AchievementStat> Items, int TotalRecords)> GetPagedAchievementsAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default);
    Task<List<AchievementStat>> GetAchievementsAsync(bool activeOnly = false, CancellationToken ct = default);
    Task<AchievementStat?> GetAchievementByIdAsync(int id, CancellationToken ct = default);
    Task<AchievementStat> AddAchievementAsync(AchievementStat stat, CancellationToken ct = default);
    Task UpdateAchievementAsync(AchievementStat stat, CancellationToken ct = default);
    Task DeleteAchievementAsync(AchievementStat stat, CancellationToken ct = default);

    Task<(List<TileFeature> Items, int TotalRecords)> GetPagedFeaturesAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default);
    Task<List<TileFeature>> GetFeaturesAsync(bool activeOnly = false, CancellationToken ct = default);
    Task<TileFeature?> GetFeatureByIdAsync(int id, CancellationToken ct = default);
    Task<TileFeature> AddFeatureAsync(TileFeature feature, CancellationToken ct = default);
    Task UpdateFeatureAsync(TileFeature feature, CancellationToken ct = default);
    Task DeleteFeatureAsync(TileFeature feature, CancellationToken ct = default);

    Task<(List<SurfaceApplication> Items, int TotalRecords)> GetPagedSurfacesAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default);
    Task<List<SurfaceApplication>> GetSurfacesAsync(bool activeOnly = false, CancellationToken ct = default);
    Task<SurfaceApplication?> GetSurfaceByIdAsync(int id, CancellationToken ct = default);
    Task<SurfaceApplication?> GetSurfaceBySlugAsync(string slug, bool activeOnly = false, CancellationToken ct = default);
    Task<bool> SurfaceSlugExistsAsync(string slug, int? excludeId = null, CancellationToken ct = default);
    Task<SurfaceApplication> AddSurfaceAsync(SurfaceApplication surface, CancellationToken ct = default);
    Task UpdateSurfaceAsync(SurfaceApplication surface, CancellationToken ct = default);
    Task DeleteSurfaceAsync(SurfaceApplication surface, CancellationToken ct = default);

    Task<(List<SiteContentBlock> Items, int TotalRecords)> GetPagedContentBlocksAsync(PaginationRequest request, CancellationToken ct = default);
    Task<List<SiteContentBlock>> GetAllContentBlocksAsync(CancellationToken ct = default);
    Task<SiteContentBlock?> GetContentBlockByKeyAsync(string key, CancellationToken ct = default);
    Task<SiteContentBlock> UpsertContentBlockAsync(string key, SiteContentBlock input, CancellationToken ct = default);

    Task<(List<AdminAuthAuditLog> Items, int TotalRecords)> GetPagedAuditLogsAsync(PaginationRequest request, CancellationToken ct = default);
    Task<List<AdminAuthAuditLog>> GetRecentAuditLogsAsync(int take = 50, CancellationToken ct = default);
    Task<(List<EmailOutboxRecord> Items, int TotalRecords)> GetPagedEmailOutboxAsync(PaginationRequest request, CancellationToken ct = default);
    Task<List<EmailOutboxRecord>> GetRecentEmailOutboxAsync(int take = 50, CancellationToken ct = default);
}
